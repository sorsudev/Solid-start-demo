import { createSignal, Show } from "solid-js";
import BaseModal from "./BaseModal";

export default function ChangePasswordModal(props) {
  const [password, setPassword] = createSignal("");
  const [error, setError] = createSignal("");
  const [success, setSuccess] = createSignal("");
  const [loading, setLoading] = createSignal(false);

  const submit = async () => {
    setError("");
    setSuccess("");

    if (!password().trim()) {
      return setError("La contraseña no puede estar vacía");
    }

    if (password().length < 6) {
      return setError("La contraseña debe tener al menos 6 caracteres");
    }

    setLoading(true);
    try {
      await props.onChangePassword({
        id: props.userId,
        password: password().trim(),
      });

      setSuccess("✅ Contraseña actualizada correctamente");
      setPassword("");

      // Cierra el modal con un pequeño retardo
      setTimeout(() => props.onClose(), 1000);
    } catch (err) {
      setError(err?.message || "Error al cambiar la contraseña");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      open={props.open}
      title={
        <>
          Cambiar contraseña de{" "}
          <span class="text-blue-700 font-semibold">{props.username}</span>{" "}
          {props.role && (
            <span class="text-gray-600 text-sm">({props.role})</span>
          )}
        </>
      }
      onConfirm={submit}
      onCancel={props.onClose}
      confirmText="Cambiar"
      loading={loading()}
    >
      <div class="space-y-2">
        <label class="text-sm block mb-1">Nueva contraseña</label>
        <input
          type="password"
          placeholder="Nueva contraseña"
          class="w-full border p-2 rounded"
          value={password()}
          onInput={(e) => setPassword(e.target.value)}
        />

        <Show when={error()}>
          <p class="text-red-600 text-sm mt-1">{error()}</p>
        </Show>

        <Show when={success()}>
          <p class="text-green-600 text-sm mt-1">{success()}</p>
        </Show>
      </div>
    </BaseModal>
  );
}