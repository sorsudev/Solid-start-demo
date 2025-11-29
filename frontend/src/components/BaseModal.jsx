import { Show } from "solid-js";
import { Motion } from "solid-motionone";

export default function BaseModal(props) {
  if (!props.open) return null;

  return (
    <div
      class="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      onClick={props.onCancel}
    >
      <Motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25 }}
        class={`bg-white rounded-xl shadow-2xl p-6 w-full ${props.width || "max-w-md"} space-y-4`}
        onClick={(e) => e.stopPropagation()}
      >
        <Show when={props.title}>
          <h2 class="text-lg font-semibold text-center">{props.title}</h2>
        </Show>

        <div>{props.children}</div>

        <Show when={props.showFooter ?? true}>
          <div class="flex justify-end gap-2 pt-3">
            <button
              type="button"
              class="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded"
              onClick={props.onCancel}
              disabled={props.loading}
            >
              {props.cancelText || "Cancelar"}
            </button>
            <Show when={props.onConfirm}>
              <button
                type="button"
                class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-60"
                onClick={props.onConfirm}
                disabled={props.loading}
              >
                {props.loading
                  ? "Guardando..."
                  : props.confirmText || "Aceptar"}
              </button>
            </Show>
          </div>
        </Show>
      </Motion.div>
    </div>
  );
}