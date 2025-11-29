import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { echoJson, genRandomPassword } from "../helpers/index.js";
import { requireAdmin, requireLogin } from "../utils/auth.js";

export const resolvers = {
  Query: {
    schools: async (_, __, { prisma }) => {
      return prisma.school.findMany({
        orderBy: { name: "asc" },
        include: { users: true },
      });
    },
    usersBySchool: async (_, __, { prisma, user, schoolSubdomain }) => {
      requireLogin(user);
      return prisma.user.findMany({ where: { schoolId: user.schoolId }, orderBy: { username: "asc" } });
    },
    studentsBySchool: async (_, __, { prisma, user }) => {
      if (!user) throw new Error("No autenticado");
      return prisma.student.findMany({ where: { schoolId: user.schoolId }, orderBy: { name: "asc" } });
    },
  },
  School: {
    adminUsername: (parent) => {
      const admin = parent.users?.find(u => u.role === "admin");
      return admin?.username || null;
    }
  },
  Mutation: {
    createSchool: async (_, { data }, { prisma }) => {
      const { name, subdomain, logoKey } = data;
      const adminUsername = data.adminUsername || "admin";
      const adminPassword = data.adminPassword || genRandomPassword(12);
      console.log(adminPassword)

      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(subdomain)) {
        throw new Error("Subdomain inválido. Use solo letras minúsculas, números y guiones.");
      }

      const saltRounds = 10;
      const hashed = await bcrypt.hash(adminPassword, saltRounds);

      try {
        const school = await prisma.school.create({
          data: {
            name,
            subdomain,
            logoKey,
            users: {
              create: {
                username: adminUsername,
                password: hashed,
                role: "admin",
              },
            },
          },
          include: { users: true },
        });

        const adminUser = school.users?.[0];

        return {
          school,
          adminUsername: adminUser.username,
          adminPassword,
        };
      } catch (err) {
        if (err?.code === "P2002") {
          throw new Error("Subdomain o username ya existe.");
        }
        throw err;
      }
    },
    updateSchool: async (_, { id, data }, { prisma, user}) => {
      const updatePayload = {};
      if (data.name !== undefined) updatePayload.name = data.name;
      if (data.subdomain !== undefined) updatePayload.subdomain = data.subdomain;
      if (data.logoKey !== undefined) updatePayload.logoKey = data.logoKey;

      if (data.adminUsername) {
        const admin = await prisma.user.findUnique({ where: { username: data.adminUsername }});
        if (!admin) throw new Error("Admin user not found");
        updatePayload.adminId = admin.id;
      }

      const updated = await prisma.school.update({
        where: { id },
        data: updatePayload,
      });

      return updated;
    },
    deleteSchool: async (_, { id }, { prisma, user }) => {
      await prisma.user.deleteMany({
        where: { schoolId: id }
      });

      await prisma.school.delete({
        where: { id }
      });

      return true;
    },
    createUser: async (_, { data }, { prisma, user }) => {
      requireAdmin(user);

      const { username, password, role = "staff", schoolId } = data;
      const targetSchoolId = schoolId || user.schoolId;
      if (String(targetSchoolId) !== String(user.schoolId)) {
        throw new Error("No autorizado para crear usuarios en otra escuela");
      }

      const hashed = await bcrypt.hash(password, 10);

      const created = await prisma.user.create({
        data: {
          username,
          password: hashed,
          role,
          school: { connect: { id: targetSchoolId } },
        },
      });

      created.password = null;
      return created;
    },
    updateUser: async (_, { id, data }, { prisma, user }) => {
      requireAdmin(user);

      const target = await prisma.user.findUnique({ where: { id: Number(id) }});
      if (!target) throw new Error("Usuario no encontrado");
      if (String(target.schoolId) !== String(user.schoolId)) throw new Error("Acceso denegado");

      const payload = {};
      if (data.username !== undefined) payload.username = data.username;
      if (data.role !== undefined) payload.role = data.role;
      if (data.password !== undefined && data.password) {
        payload.password = await bcrypt.hash(data.password, 10);
      }

      const updated = await prisma.user.update({
        where: { id: Number(id) },
        data: payload,
      });

      updated.password = null;
      return updated;
    },
    deleteUser: async (_, { id }, { prisma, user }) => {
      requireAdmin(user);
      const target = await prisma.user.findUnique({ where: { id: id }});
      if (!target) throw new Error("Usuario no encontrado");
      if (String(target.schoolId) !== String(user.schoolId)) throw new Error("Acceso denegado");

      if (target.role === "admin") {
        const adminCount = await prisma.user.count({
          where: { schoolId: user.schoolId, role: "admin" }
        });
        if (adminCount <= 1) {
          throw new Error("No se puede eliminar el último admin de la escuela");
        }
      }

      await prisma.user.delete({ where: { id: id }});
      return true;
    },
    changeUserPassword: async (_, { id, password }, { prisma, user }) => {
      requireAdmin(user);
      const target = await prisma.user.findUnique({ where: { id: id }});
      if (!target) throw new Error("Usuario no encontrado");
      if (String(target.schoolId) !== String(user.schoolId)) throw new Error("Acceso denegado");

      const hash = await bcrypt.hash(password, 10);
      await prisma.user.update({ where: { id: id }, data: { password: hash }});
      return true;
    },
    login: async (_root, { username, password, subdomain }, { prisma }) => {
      const school = await prisma.school.findUnique({
        where: { subdomain }
      });

      if (!school) {
        throw new Error("La escuela no existe");
      }

      const user = await prisma.user.findFirst({
        where: {
          username,
          schoolId: school.id
        }
      });

      if (!user) {
        throw new Error("Usuario inválido para esta escuela");
      }

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        throw new Error("Contraseña incorrecta");
      }

      const token = jwt.sign(
        {
          userId: user.id,
          schoolId: user.schoolId,
          role: user.role,
          subdomain: subdomain
        },
        process.env.JWT_SECRET ?? "12345678",
        { expiresIn: "1d" }
      );

      return {
        token,
        user
      };
    },
    generateAvatarUploadUrl: async(_, { fileName, mimeType }, { fastify, user }) => {
      requireAdmin(user);
      if (!fastify?.s3) throw new Error("S3 no configurado");
      const key = `logos/${crypto.randomUUID()}-${fileName.replace(/\s+/g, "-")}`;

      const command = new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: key,
        ContentType: mimeType,
      });

      const uploadUrl = await getSignedUrl(fastify.s3, command, { expiresIn: 60 * 5 });

      return { uploadUrl, key };
    }
  },
};