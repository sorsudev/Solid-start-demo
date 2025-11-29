import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";

const uploadSchema = z.object({
  userId: z.string().uuid(),
  fileType: z.enum(["image/jpeg", "image/png", "image/jpeg"]),
});

export default async function uploadAvatarRoute(fastify) {
  const s3 = new S3Client({
    region: process.env.S3_REGION,
    endpoint: process.env.S3_ENDPOINT,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY,
      secretAccessKey: process.env.S3_SECRET_KEY,
    },
    forcePathStyle: true,
  });

  fastify.post("/upload/avatar/presign", async (req, reply) => {
    const parse = uploadSchema.safeParse(req.body);
    if (!parse.success) {
      return reply.badRequest("Invalid input");
    }

    const { userId, fileType } = parse.data;
    const ext = fileType === "image/png" ? "png" : "jpg";

    const key = `users/${userId}/avatar.${ext}`;

    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      ContentType: fileType,
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 60 });

    reply.send({
      uploadUrl,
      fileUrl: `${process.env.PUBLIC_S3_URL}/${key}`,
    });
  });
}