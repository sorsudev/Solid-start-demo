import { Motion } from "solid-motionone";

export default function Modal(props) {
  if (!props.open) return null;

  return (
    <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <Motion.div
        initial={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ duration: 0.22 }}
        class="bg-white p-6 rounded-lg w-80"
      >
        {props.children}

        <button
          class="mt-3 text-sm text-gray-600 underline"
          onClick={props.onClose}
        >
          Cancelar
        </button>
      </Motion.div>
    </div>
  );
}