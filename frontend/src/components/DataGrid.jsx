import { createEffect, onCleanup } from "solid-js";
import { Grid } from "gridjs";

export default function DataGrid(props) {
  let container;
  let gridInstance;

  const clickHandler = (e) => {
    const editBtn = e.target.closest(".edit-btn");
    const deleteBtn = e.target.closest(".delete-btn");
    const changePwdBtn = e.target.closest(".changepwd-btn");

    if (!props.rowToObject) return;

    if (editBtn) {
      const id = editBtn.getAttribute("data-id");
      const row = props.data.find(r => r[0] == id);
      const obj = props.rowToObject(row);
      props.onEdit?.(obj);
    }

    if (deleteBtn) {
      const id = deleteBtn.getAttribute("data-id");
      props.onDelete?.(id);
    }

    if (changePwdBtn) {
      const id = changePwdBtn.getAttribute("data-id");
      props.onChangePwd?.(id);
    }
  };

  const initGrid = () => {
    if (gridInstance) {
      gridInstance.updateConfig({
        data: props.data
      }).forceRender();
    } else {
      gridInstance = new Grid({
        columns: props.columns,
        data: props.data,
        pagination: {
          enabled: true,
          limit: props.limit || 10,
        },
        search: true,
        sort: true,
      }).render(container);

      container.addEventListener("click", clickHandler);
    }
  };

  createEffect(initGrid);

  onCleanup(() => {
    container?.removeEventListener("click", clickHandler);
    if (gridInstance) gridInstance.destroy();
  });

  return <div ref={container}></div>;
}