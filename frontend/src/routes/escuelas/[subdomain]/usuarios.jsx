import { createSignal, onMount, Show } from "solid-js";
import { useParams } from "@solidjs/router";
import DataGrid from "~/components/DataGrid";
import UserModal from "~/components/UserModal";
import ChangePasswordModal from "~/components/ChangePasswordModal";
import BaseModal from "~/components/BaseModal";
import "gridjs/dist/theme/mermaid.css";
import { html } from "gridjs";
import {
  getUsersBySchool,
  createUserAPI,
  updateUserAPI,
  deleteUserAPI,
  changeUserPasswordAPI
} from "~/lib/api";

export default function UsuariosPage() {
  const params = useParams();
  const subdomain = params.subdomain;

  const [rows, setRows] = createSignal([]);
  const [loading, setLoading] = createSignal(true);
  const [modalOpen, setModalOpen] = createSignal(false);
  const [selectedUser, setSelectedUser] = createSignal(null);
  const [confirmDelete, setConfirmDelete] = createSignal(null);
  const [toast, setToast] = createSignal("");
  const [changePwdOpen, setChangePwdOpen] = createSignal(false);
  const [pwdUserId, setPwdUserId] = createSignal(null);
  const [roles, setRoles] = createSignal(["admin", "teacher", "student"]);

  const showToast = (m) => {
    setToast(m);
    setTimeout(() => setToast(""), 2500);
  };

  async function loadUsers() {
    setLoading(true);
    try {
      const data = await getUsersBySchool();
      const rowsMapped = data.map((u) => [u.id, u.username, u.role, u.createdAt, u]);
      setRows(rowsMapped);
    } catch (err) {
      console.error(err);
      showToast("Error cargando usuarios");
    } finally {
      setLoading(false);
      setTimeout(attachGridEvents, 200);
    }
  }

  onMount(() => {
    loadUsers().then(() => attachGridEvents());
  });

  function attachGridEvents() {
    document.addEventListener("click", (e) => {
      const editBtn = e.target.closest(".edit-btn");
      const deleteBtn = e.target.closest(".delete-btn");
      const pwdBtn = e.target.closest(".changepwd-btn");

      if (editBtn) {
        const id = editBtn.getAttribute("data-id");
        const user = rows().find((r) => String(r[0]) === String(id))?.[4];
        if (user) {
          setSelectedUser(user);
          setModalOpen(true);
        }
      }

      if (deleteBtn) {
        const id = deleteBtn.getAttribute("data-id");
        const user = rows().find((r) => String(r[0]) === String(id))?.[4];
        if (user) {
          setConfirmDelete(user);
        }
      }

      if (pwdBtn) {
        const id = pwdBtn.getAttribute("data-id");
        const user = rows().find((r) => String(r[0]) === String(id))?.[4];
        if (user) {
          setPwdUserId(id);
          setSelectedUser(user);
          setChangePwdOpen(true);
        }
      }
    });
  }

  const handleSave = async (payload) => {
    try {
      if (selectedUser()) {
        await updateUserAPI(selectedUser().id, {
          username: payload.username,
          role: payload.role
        });
        showToast("✅ Usuario actualizado");
      } else {
        await createUserAPI({
          username: payload.username,
          password: payload.password,
          role: payload.role
        });
        showToast("✅ Usuario creado");
      }
      await loadUsers();
    } catch (err) {
      console.error(err);
      throw new Error(err?.message || "Error guardando usuario");
    }
  };

  const handleDeleteNow = async (id) => {
    try {
      await deleteUserAPI(id);
      showToast("🗑 Usuario eliminado");
      await loadUsers();
    } catch (err) {
      console.error(err);
      showToast("Error al eliminar usuario");
    } finally {
      setConfirmDelete(null);
    }
  };

  const handleChangePwd = async ({ id, password }) => {
    try {
      await changeUserPasswordAPI(id, password);
      showToast("🔑 Contraseña actualizada");
      await loadUsers();
    } catch (err) {
      console.error(err);
      showToast("Error cambiando contraseña");
    }
  };

  const gridButtons = (user) => `
    <div class="flex gap-3 justify-center">
      <button class="edit-btn" data-id="${user.id}" title="Editar">✏️</button>
      <button class="changepwd-btn" data-id="${user.id}" title="Cambiar contraseña">🔑</button>
      <button class="delete-btn" data-id="${user.id}" title="Eliminar">🗑</button>
    </div>
  `;

  return (
    <div class="p-6 max-w-5xl mx-auto space-y-4">
      <h1 class="text-2xl font-bold">Usuarios — {subdomain}</h1>

      <button
        class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        onClick={() => {
          setSelectedUser(null);
          setModalOpen(true);
        }}
      >
        ➕ Nuevo Usuario
      </button>

      <Show when={!loading()} fallback={<p>Cargando usuarios...</p>}>
        {rows().length > 0 ? (
          <DataGrid
            data={rows()}
            columns={[
              "ID",
              "Usuario",
              "Rol",
              "Creado",
              {
                name: "Acciones",
                formatter: (cell, row) => {
                  const u = row.cells[4].data;
                  return html(gridButtons(u));
                },
                sort: false,
                search: false
              }
            ]}
            limit={10}
          />
        ) : (
          <p>No hay usuarios.</p>
        )}
      </Show>

      <Show when={toast()}>
        <div class="fixed bottom-4 right-4 bg-black text-white px-4 py-2 rounded shadow-lg">
          {toast()}
        </div>
      </Show>

      <Show when={modalOpen()}>
        <UserModal
          open={true}
          user={selectedUser()}
          roles={roles()}
          onSubmit={handleSave}
          onClose={() => setModalOpen(false)}
        />
      </Show>

      <Show when={confirmDelete()}>
        <BaseModal
          open={confirmDelete()}
          title={
            <>
              ¿Eliminar al usuario{" "}
              <span class="text-red-600 font-bold">{confirmDelete().username}</span>
              {confirmDelete().role && (
                <span class="text-gray-600 text-sm">
                  {" "}
                  ({confirmDelete().role})
                </span>
              )}
              ?
            </>
          }
          confirmText="Sí, eliminar"
          cancelText="Cancelar"
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => handleDeleteNow(confirmDelete().id)}
        />
      </Show>

      <Show when={changePwdOpen()}>
        <ChangePasswordModal
          open={changePwdOpen()}
          userId={pwdUserId()}
          username={selectedUser()?.username}
          role={selectedUser()?.role} 
          onClose={() => {
            setChangePwdOpen(false);
            setPwdUserId(null);
          }}
          onChangePassword={({ id, password }) =>
            handleChangePwd({ id, password })
          }
        />
      </Show>
    </div>
  );
}