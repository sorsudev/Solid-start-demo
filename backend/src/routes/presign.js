import fp from "fastify-plugin";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";

export default fp(async function (fastify, opts) {
  const s3 = fastify.s3;
  const BUCKET = process.env.S3_BUCKET;
  const PRESIGN_TTL = Number(process.env.PRESIGN_TTL || 60);
  const MAX_SIZE = Number(process.env.MAX_AVATAR_SIZE || 2 * 1024 * 1024);

  fastify.post("/api/presign", {
    schema: {
      body: {
        type: "object",
        required: ["filename", "contentType", "size"],
        properties: {
          filename: { type: "string" },
          contentType: { type: "string" },
          size: { type: "number" }
        }
      }
    }
  }, async (req, reply) => {
    try {
      const schema = z.object({
        filename: z.string().min(1).max(200),
        contentType: z.string(),
        size: z.number().int().positive()
      });
      const { filename, contentType, size } = schema.parse(req.body);

      const allowed = ["image/png", "image/jpeg", "image/webp"];
      if (!allowed.includes(contentType)) {
        return reply.code(400).send({ error: "Tipo de archivo no permitido" });
      }
      if (size > MAX_SIZE) {
        return reply.code(400).send({ error: "Archivo demasiado grande" });
      }

      const sanitized = filename.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_.-]/g, "");
      const key = `avatars/${user.id}/${Date.now()}-${sanitized}`;

      const putCmd = new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        ContentType: contentType,
      });

      const url = await getSignedUrl(s3, putCmd, { expiresIn: PRESIGN_TTL });

      let publicUrl = null;
      if (process.env.PUBLIC_S3_URL) {
        publicUrl = `${process.env.PUBLIC_S3_URL.replace(/\/$/, "")}/${key}`;
      }

      return reply.send({ url, key, expiresIn: PRESIGN_TTL, publicUrl });
    } catch (err) {
      fastify.log.error(err);
      return reply.code(500).send({ error: "Error generando presigned URL" });
    }
  });
});