import Fastify from "fastify";
import fastifyCors from "@fastify/cors";
import fastifyJwt from "@fastify/jwt";
import mercurius from "mercurius";
import presignRoute from "./src/routes/presign.js";
import uploadAvatarRoute from "./src/routes/upload-avatar.js";
import { PrismaClient } from "@prisma/client";
import { resolvers } from "./graphql/resolvers.js";
import { s3 } from "./src/plugins/s3.js";
import { schema } from "./graphql/schema.js";

const prisma = new PrismaClient();
const fastify = Fastify({ logger: true });
const jwtSecret = process.env.JWT_SECRET || "12345678";

fastify.decorate("jwtSecret", jwtSecret);
fastify.decorate("s3", s3);
fastify.decorate("prisma", prisma);
fastify.register(presignRoute);
fastify.register(uploadAvatarRoute);

fastify.register(fastifyCors, {
  origin: [process.env.FRONTEND_ORIGIN || "http://localhost:3000"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "x-school-subdomain"],
  exposedHeaders: ["ETag"]
});

fastify.register(fastifyJwt, {
  secret: fastify.jwtSecret,
  sign: { expiresIn: "2h" }
});

fastify.register(mercurius, {
  schema,
  resolvers,
  graphiql: false,
  context: async (req, reply) => {
    const authHeader = req.headers.authorization;
    const subdomainHeader = req.headers["x-school-subdomain"] || null;

    let user = null;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];

      try {
        const decoded = await fastify.jwt.verify(token);
        user = decoded;
        console.log(token)
      } catch (err) {
        console.log("Token inválido o expirado:", err.message);
        reply.code(401);
        throw new Error("Token inválido o expirado");
      }

      if (!subdomainHeader) {
        reply.code(403);
        throw new Error("Falta subdominio");
      }

      if (user.subdomain !== subdomainHeader) {
        reply.code(403);
        throw new Error("Subdominio inválido para este usuario");
      }
    }

    return {
      fastify,
      prisma,
      req,
      reply,
      user,
      schoolSubdomain: subdomainHeader
    };
  },
  path: "/apiquery"
});

fastify.addHook("onSend", async (req, reply, payload) => {
  try {
    const res = JSON.parse(payload);
    if (res?.errors?.length) {
      const status = res.errors[0]?.extensions?.http?.status;
      if (status) reply.status(status);
    }
  } catch {

  }
  return payload;
});

try {
  await fastify.listen({ port: process.env.BACKEND_PORT || 4000, host: "0.0.0.0" });
  fastify.log.info("Server listening");
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}