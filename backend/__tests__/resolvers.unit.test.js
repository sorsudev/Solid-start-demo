import { describe, it, expect, vi, beforeEach } from "vitest";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { resolvers } from "../graphql/resolvers.js";
import { prismaMock } from "../../../__mocks__/prisma.js";

vi.mock("bcrypt");
vi.mock("jsonwebtoken");

describe("Resolvers Unit Tests con Prisma Mock", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("✅ createSchool crea escuela y admin correctamente", async () => {
    bcrypt.hash.mockResolvedValue("hashed-pass");
    prismaMock.school.create.mockResolvedValue({
      id: 1,
      name: "Mi Escuela",
      subdomain: "miescuela",
      users: [{ id: 99, username: "admin" }]
    });

    const result = await resolvers.Mutation.createSchool(
      {},
      { data: { name: "Mi Escuela", subdomain: "miescuela" } },
      { prisma: prismaMock }
    );

    expect(prismaMock.school.create).toHaveBeenCalled();
    expect(result.school.name).toBe("Mi Escuela");
    expect(result.adminUsername).toBe("admin");
    expect(result.adminPassword).toBeDefined();
  });

  it("❌ createSchool lanza error por subdominio inválido", async () => {
    await expect(
      resolvers.Mutation.createSchool(
        {},
        { data: { name: "Escuela", subdomain: "MAYUSCULAS" } },
        { prisma: prismaMock }
      )
    ).rejects.toThrow(/Subdomain inválido/);
  });

  it("✅ login retorna token y usuario", async () => {
    prismaMock.school.findUnique.mockResolvedValue({ id: 2, subdomain: "demo" });
    prismaMock.user.findFirst.mockResolvedValue({
      id: 10,
      schoolId: 2,
      username: "oscar",
      password: "hashed",
      role: "admin",
    });
    bcrypt.compare.mockResolvedValue(true);
    jwt.sign.mockReturnValue("jwt_token");

    const res = await resolvers.Mutation.login(
      {},
      { username: "oscar", password: "1234", subdomain: "demo" },
      { prisma: prismaMock }
    );

    expect(res.token).toBe("jwt_token");
    expect(res.user.username).toBe("oscar");
  });

  it("❌ login lanza error si contraseña incorrecta", async () => {
    prismaMock.school.findUnique.mockResolvedValue({ id: 1, subdomain: "test" });
    prismaMock.user.findFirst.mockResolvedValue({
      id: 2,
      schoolId: 1,
      username: "wrong",
      password: "hashed",
      role: "staff",
    });
    bcrypt.compare.mockResolvedValue(false);

    await expect(
      resolvers.Mutation.login(
        {},
        { username: "wrong", password: "bad", subdomain: "test" },
        { prisma: prismaMock }
      )
    ).rejects.toThrow(/Contraseña incorrecta/);
  });

  it("✅ deleteUser elimina correctamente", async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: 5,
      schoolId: 10,
      role: "staff",
    });
    prismaMock.user.delete.mockResolvedValue(true);

    const userCtx = { schoolId: 10, role: "admin" };

    const result = await resolvers.Mutation.deleteUser(
      {},
      { id: 5 },
      { prisma: prismaMock, user: userCtx }
    );

    expect(result).toBe(true);
    expect(prismaMock.user.delete).toHaveBeenCalledWith({ where: { id: 5 } });
  });
});