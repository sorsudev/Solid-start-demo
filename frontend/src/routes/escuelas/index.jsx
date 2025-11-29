import { createSignal, onMount, Show } from "solid-js";
import DataGrid from "~/components/DataGrid";
import BaseModal from "~/components/BaseModal";
import SchoolModal from "~/components/SchoolModal";
import "gridjs/dist/theme/mermaid.css";
import { getAllSchools, graphQLClient } from "~/lib/api";
import { html } from "gridjs";

export default function Escuelas() {
  const [rows, setRows] = createSignal([]);
  const [loading, setLoading] = createSignal(true);
  const [schoolModalOpen, setSchoolModalOpen] = createSignal(false);
  const [editSchool, setEditSchool] = createSignal(null);
  const [confirmDelete, setConfirmDelete] = createSignal(null);
  const [toastMsg, setToastMsg] = createSignal("");

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2500);
  };

  const openNewModal = () => {
    setEditSchool(null);
    setSchoolModalOpen(true);
  };

  const openEditModal = (school) => {
    setEditSchool(school);
    setSchoolModalOpen(true);
  };

  async function loadSchools() {
    setLoading(true);
    try {
      const res = await getAllSchools();
      setRows(
        res.schools.map((s) => [
          s.id,
          s.name,
          s.subdomain,
          s.adminUsername,
          s,
        ])
      );
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  async function handleSaveSchool(data) {
    if (data.id) {
      await graphQLClient.request(
        `
        mutation UpdateSchool($id: String!, $name: String!, $sub: String!) {
          updateSchool(id: $id, data: { name: $name, subdomain: $sub }) {
            id
          }
        }
      `,
        { id: data.id, name: data.name, sub: data.subdomain }
      );
      showToast("✅ Escuela actualizada");
    } else {
      await graphQLClient.request(
        `
        mutation ($name: String!, $username: String, $sub: String!) {
          createSchool(data: {
            name: $name,
            adminUsername: $username,
            subdomain: $sub
          }) {
            id
          }
        }
      `,
        {
          name: data.name,
          sub: data.subdomain,
          username: data.adminUsername,
        }
      );
      showToast("✅ Escuela creada");
    }

    setSchoolModalOpen(false);
    await loadSchools();
  }

  async function deleteSchoolNow(id) {
    await graphQLClient.request(
      `
      mutation ($id: ID!) {
        deleteSchool(id: $id)
      }
    `,
      { id }
    );

    setConfirmDelete(null);
    showToast("🗑 Escuela eliminada");
    await loadSchools();
  }

  onMount(loadSchools);

  return (
    <div class="p-6 max-w-5xl mx-auto space-y-4">
      <h1 class="text-2xl font-bold">Escuelas</h1>

      <button
        class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        onClick={openNewModal}
      >
        ➕ Nueva Escuela
      </button>

      <Show when={!loading()} fallback={<p>Cargando escuelas...</p>}>
        {rows().length > 0 ? (
          <DataGrid
            data={rows()}
            columns={[
              "ID",
              "Nombre",
              "Subdominio",
              "Usuario",
              {
                name: "Acciones",
                sort: false,
                search: false,
                formatter: (cell, row) => {
                  const school = row.cells[4].data;
                  return html(`
                    <div class="flex gap-3 justify-center">
                      <button class="edit-btn" data-id="${school.id}" title="Editar">✏️</button>
                      <button class="delete-btn" data-id="${school.id}" title="Eliminar">🗑</button>
                    </div>
                  `);
                },
              },
            ]}
            limit={10}
            rowToObject={(row) => ({
              id: row[0],
              name: row[1],
              subdomain: row[2],
              adminUsername: row[3],
            })}
            onEdit={(school) => openEditModal(school)}
            onDelete={(id) => {
              const s = rows().find((r) => r[0] === id);
              if (s) {
                setConfirmDelete({
                  id: s[0],
                  name: s[1],
                  subdomain: s[2],
                  adminUsername: s[3],
                });
              }
            }}
          />
        ) : (
          <p>No hay escuelas registradas.</p>
        )}
      </Show>

      <Show when={toastMsg()}>
        <div class="fixed bottom-4 right-4 bg-black text-white px-4 py-2 rounded shadow-lg">
          {toastMsg()}
        </div>
      </Show>

      <SchoolModal
        open={schoolModalOpen()}
        onClose={() => setSchoolModalOpen(false)}
        school={editSchool()}
        onSave={handleSaveSchool}
      />

      <Show when={confirmDelete()}>
        <BaseModal
          open={confirmDelete()}
          title={
            <>
              ¿Eliminar la escuela{" "}
              <span class="text-red-600 font-bold">{confirmDelete().name}</span>?
            </>
          }
          confirmText="Sí, eliminar"
          cancelText="Cancelar"
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => deleteSchoolNow(confirmDelete().id)}
        >
          <Show when={confirmDelete().adminUsername}>
            <p class="text-center text-gray-600 text-sm">
              Administrador:{" "}
              <span class="font-medium">{confirmDelete().adminUsername}</span>
            </p>
          </Show>
        </BaseModal>
      </Show>
    </div>
  );
}