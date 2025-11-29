import { test, expect } from "@playwright/test";
import { mockGraphQL } from "./utils/mockGraphQL.js";

const SUBDOMINIO = "cn";
const fakeUsers = [
  { id: "u1", username: "admincn", role: "admin", createdAt: "2025-01-01" },
  { id: "u2", username: "profeluz", role: "teacher", createdAt: "2025-01-05" },
];

test.describe("Gestión de Usuarios (mock con helper)", () => {

  test.beforeEach(async ({ page }) => {
    if (process.env.DEBUG) {
      page.on("request", (req) => {
        if (req.url().includes("/apiquery")) {
          console.log("➡️ GraphQL request:", req.postData());
        }
      });
    }

    await mockGraphQL(page, {
      usersBySchool: () => ({
        data: { usersBySchool: fakeUsers },
      }),

      CreateUser: (vars) => {
        const newUser = {
          id: `u${fakeUsers.length + 1}`,
          username: vars.data.username,
          role: vars.data.role,
          createdAt: new Date().toISOString(),
        };
        fakeUsers.push(newUser);
        return { data: { createUser: newUser } };
      },

      UpdateUser: (vars) => {
        const user = fakeUsers.find((x) => x.id === vars.id);
        if (user) Object.assign(user, vars.data);
        return { data: { updateUser: { id: vars.id } } };
      },

      DeleteUser: (vars) => {
        const idx = fakeUsers.findIndex((x) => x.id === vars.id);
        if (idx >= 0) fakeUsers.splice(idx, 1);
        return { data: { deleteUser: true } };
      },

      ChangePwd: () => ({
        data: { changeUserPassword: true },
      }),
    });

    await page.goto(`/escuelas/${SUBDOMINIO}/usuarios`);
  });

  // --- Tests individuales ---

  test("Muestra lista de usuarios mockeados", async ({ page }) => {
    await page.waitForSelector(".gridjs-container");
    await expect(page.getByText("admincn")).toBeVisible();
    await expect(page.getByText("profeluz")).toBeVisible();
  });

  test("Crea un nuevo usuario (mock)", async ({ page }) => {
    await page.getByRole("button", { name: /Nuevo Usuario/i }).click();

    await page.getByPlaceholder("Nombre de usuario").fill("nuevoUser");
    await page.getByPlaceholder("Contraseña").fill("123456");
    await page.selectOption("select", "student");

    await page.getByRole("button", { name: /Crear/i }).click();

    await expect(page.locator("text=✅ Usuario creado")).toBeVisible();

    await expect(page.getByText("nuevoUser")).toBeVisible();
  });

  test("Actualiza un usuario existente (mock)", async ({ page }) => {
    await page.locator(".edit-btn").first().click();

    await page.getByPlaceholder("Nombre de usuario").fill("admincn_editado");
    await page.selectOption("select", "teacher");

    await page.getByRole("button", { name: /Actualizar/i }).click();

    await expect(page.locator("text=✅ Usuario actualizado")).toBeVisible();
    await expect(page.getByText("admincn_editado")).toBeVisible();
  });

  test("Elimina un usuario (mock)", async ({ page }) => {
    await page.locator(".delete-btn").first().click();
    await page.getByRole("button", { name: /Sí, eliminar/i }).click();

    await expect(page.locator("text=🗑 Usuario eliminado")).toBeVisible();
  });

  test("Cambia la contraseña de un usuario (mock)", async ({ page }) => {
    await page.locator(".changepwd-btn").first().click();

    await expect(page.getByText("Cambiar contraseña")).toBeVisible();

    await page.getByPlaceholder("Nueva contraseña").fill("nueva123");
    await page.getByRole("button", { name: /Cambiar/i }).click();

    await expect(page.locator("text=🔑 Contraseña actualizada")).toBeVisible();
  });
});