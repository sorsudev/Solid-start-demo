import { test, expect } from "@playwright/test";
import { mockGraphQL } from "./utils/mockGraphQL.js";

// 👇 Persistente entre tests y recargas
const fakeSchools = [
  {
    id: "s1",
    name: "Colegio Nacional",
    adminUsername: "admincn",
    subdomain: "cn",
  },
  {
    id: "s2",
    name: "Instituto Aurora",
    adminUsername: "adminaurora",
    subdomain: "aurora",
  },
];

test.describe("Gestión de Escuelas (mock con helper)", () => {
  test.beforeEach(async ({ page }) => {
    // 🪲 Debug opcional: muestra requests GraphQL si DEBUG=1
    if (process.env.DEBUG) {
      page.on("request", (req) => {
        if (req.url().includes("/apiquery")) {
          console.log("➡️ GraphQL request:", req.postData());
        }
      });
    }

    await mockGraphQL(page, {
      schools: () => ({
        data: { schools: fakeSchools },
      }),

      createSchool: (vars) => {
        const newSchool = {
          id: `s${fakeSchools.length + 1}`,
          ...vars,
        };
        fakeSchools.push(newSchool);
        return { data: { createSchool: newSchool } };
      },

      UpdateSchool: (vars) => {
        const school = fakeSchools.find((s) => s.id === vars.id);
        if (school) Object.assign(school, vars);
        return { data: { updateSchool: school } };
      },

      deleteSchool: (vars) => {
        const idx = fakeSchools.findIndex((s) => s.id === vars.id);
        if (idx >= 0) fakeSchools.splice(idx, 1);
        return { data: { deleteSchool: true } };
      },
    });

    await page.goto("/escuelas");
    await page.waitForSelector(".gridjs-container");
  });

  test("Muestra lista de escuelas mockeadas", async ({ page }) => {
    await expect(page.getByText("Colegio Nacional")).toBeVisible();
    await expect(page.getByText("Instituto Aurora")).toBeVisible();
  });

  test("Crea una nueva escuela (mock)", async ({ page }) => {
    await page.getByRole("button", { name: /Nueva Escuela/i }).click();

    await page.getByPlaceholder("Nombre").fill("Escuela del Futuro");
    await page.getByPlaceholder("Subdominio").fill("futuro");
    await page.getByPlaceholder("Usuario Admin").fill("adminfuturo");

    await page.getByRole("button", { name: /Guardar/i }).click();

    await expect(page.locator("text=✅ Escuela creada")).toBeVisible({ timeout: 5000 });

    await page.reload();
    await page.waitForSelector(".gridjs-container");

    await expect(page.getByText("Escuela del Futuro")).toBeVisible({ timeout: 5000 });
  });

  test("Edita una escuela existente (mock)", async ({ page }) => {
    await page.locator(".edit-btn").first().click();

    await page.getByPlaceholder("Nombre").fill("Colegio Nacional Renovado");
    await page.getByRole("button", { name: /Actualizar/i }).click();

    await expect(page.locator("text=✅ Escuela actualizada")).toBeVisible({ timeout: 5000 });
    await page.reload();
    await page.waitForSelector(".gridjs-container");
    await expect(page.getByText("Renovado")).toBeVisible({ timeout: 5000 });
  });

  test("Elimina una escuela (mock)", async ({ page }) => {
    await page.locator(".delete-btn").first().click();
    await page.getByRole("button", { name: /Sí, eliminar/i }).click();

    await expect(page.locator("text=🗑 Escuela eliminada")).toBeVisible({ timeout: 5000 });

    // Recarga para confirmar que ya no está en la lista
    await page.reload();
    await page.waitForSelector(".gridjs-container");
    await expect(page.getByText("Colegio Nacional")).not.toBeVisible({ timeout: 5000 });
  });
});