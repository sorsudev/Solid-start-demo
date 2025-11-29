import { createSignal, createEffect, Show } from "solid-js";
import BaseModal from "./BaseModal";

export default function UserModal(props) {
  const [username, setUsername] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [role, setRole] = createSignal("");
  const [error, setError] = createSignal("");
  const [loading, setLoading] = createSignal(false);

  createEffect(() => {
    if (props.user) {
      setUsername(props.user.username || "");
      setRole(props.user.role || props.roles?.[0] || "");
      setPassword("");
    } else {
      setUsername("");
      setPassword("");
      setRole(props.roles?.[0] || "");
    }
    setError("");
  });

  const submit = async () => {
    if (!username().trim()) return setError("El usuario es obligatorio");
    if (!props.user && !password().trim())
      return setError("La contraseña es obligatoria");
    if (!role()) return setError("Selecciona un rol");

    setLoading(true);
    try {
      await props.onSubmit({
        username: username().trim(),
        role: role(),
        ...(props.user ? {} : { password: password().trim() }),
      });
      props.onClose();
    } catch (err) {
      setError(err?.message || "Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      open={props.open}
      title={props.user ? "Editar usuario" : "Crear nuevo usuario"}
      onConfirm={submit}
      onCancel={props.onClose}
      confirmText={props.user ? "Actualizar" : "Crear"}
      loading={loading()}
    >
      <form class="space-y-3">
        <div>
          <label class="text-sm block mb-1">Usuario</label>
          <input
            type="text"
            placeholder="Nombre de usuario"
            value={username()}
            onInput={(e) => setUsername(e.target.value)}
            class="w-full border rounded p-2"
          />
        </div>

        <Show when={!props.user}>
          <div>
            <label class="text-sm block mb-1">Contraseña</label>
            <input
              type="password"
              placeholder="Contraseña"
              value={password()}
              onInput={(e) => setPassword(e.target.value)}
              class="w-full border rounded p-2"
            />
          </div>
        </Show>

        <div>
          <label class="text-sm block mb-1">Rol</label>
          <select
            value={role()}
            onChange={(e) => setRole(e.target.value)}
            class="w-full border rounded p-2"
          >
            {props.roles.map((r) => (
              <option value={r}>{r}</option>
            ))}
          </select>
        </div>

        <Show when={error()}>
          <p class="text-red-600 text-sm">{error()}</p>
        </Show>
      </form>
    </BaseModal>
  );
}