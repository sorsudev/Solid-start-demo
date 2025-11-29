import { createSignal, createEffect, Show } from "solid-js";
import BaseModal from "~/components/BaseModal";

export default function SchoolModal(props) {
  const [name, setName] = createSignal("");
  const [subdomain, setSubdomain] = createSignal("");
  const [adminUsername, setAdminUsername] = createSignal("");

  createEffect(() => {
    if (props.school) {
      setName(props.school.name);
      setSubdomain(props.school.subdomain);
      setAdminUsername(props.school.adminUsername || "");
    } else {
      setName("");
      setSubdomain("");
      setAdminUsername("");
    }
  });

  const handleSubmit = () => {
    props.onSave({
      id: props.school?.id,
      name: name(),
      subdomain: subdomain(),
      adminUsername: adminUsername(),
    });
  };

  return (
    <Show when={props.open}>
      <BaseModal
        open={props.open}
        title={props.school ? "Editar Escuela" : "Nueva Escuela"}
        confirmText={props.school ? "Actualizar" : "Guardar"}
        cancelText="Cancelar"
        onCancel={props.onClose}
        onConfirm={handleSubmit}
      >
        <div class="space-y-3">
          <input
            type="text"
            placeholder="Nombre"
            class="border p-2 w-full rounded"
            value={name()}
            onInput={(e) => setName(e.currentTarget.value)}
          />

          <input
            type="text"
            placeholder="Subdominio"
            class="border p-2 w-full rounded"
            value={subdomain()}
            onInput={(e) => setSubdomain(e.currentTarget.value)}
          />

          <Show when={!props.school}>
            <input
              type="text"
              placeholder="Usuario Admin"
              class="border p-2 w-full rounded"
              value={adminUsername()}
              onInput={(e) => setAdminUsername(e.currentTarget.value)}
            />
          </Show>
        </div>
      </BaseModal>
    </Show>
  );
}