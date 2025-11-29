import { describe, it, expect, beforeEach, vi } from "vitest";
import { resolvers } from "../graphql/resolvers.js";
import { prismaMock } from "../../../__mocks__/prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

vi.mock("bcrypt");
vi.mock("jsonwebtoken");

bcrypt.hash.mockResolvedValue("hashed_password");
bcrypt.compare.mockResolvedValue(true);
jwt.sign.mockReturnValue("mocked_jwt_token");

describe("🔗 Integration - resolvers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("createUser debe crear un usuario correctamente con rol staff", async () => {
    const fakeUser = { id: 1, schoolId: 10, role: "admin" };
    const newUserData = {
      username: "juan",
      password: "123456",
      role: "staff",
      schoolId: 10
    };

    prismaMock.user.create.mockResolvedValue({
      id: 5,
      username: "juan",
      role: "staff",
      schoolId: 10
    });

    const result = await resolvers.Mutation.createUser(
      null,
      { data: newUserData },
      { prisma: prismaMock, user: fakeUser }
    );

    expect(result).toEqual({
      id: 5,
      username: "juan",
      role: "staff",
      schoolId: 10,
      password: null
    });
  });

  it("login genera un token válido y devuelve el usuario", async () => {
    prismaMock.school.findUnique.mockResolvedValue({ id: 10, subdomain: "myschool" });
    prismaMock.user.findFirst.mockResolvedValue({
      id: 1,
      username: "admin",
      password: "hashed_password",
      schoolId: 10,
      role: "admin"
    });

    bcrypt.compare.mockResolvedValue(true);
    jwt.sign.mockReturnValue("mocked_jwt_token");

    const result = await resolvers.Mutation.login(
      null,
      { username: "admin", password: "123", subdomain: "myschool" },
      { prisma: prismaMock }
    );

    expect(result).toHaveProperty("token", "mocked_jwt_token");
    expect(result.user.username).toBe("admin");
    expect(jwt.sign).toHaveBeenCalled();
  });
});
