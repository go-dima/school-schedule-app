// Which layer is on top, read from the DOM, for the sheet's back gesture. A
// CloseWatcher is browser-global, so a sheet must itself ignore a request
// that belongs to something opened over it. The DOM is the one place that
// also sees what the sheet cannot: a static Modal.confirm, an AppModal kept a
// dialog (`sheet={false}`), a Select's dropdown. antd appends each portal to
// <body> when it opens, so document order is open order (one exception: a
// layer kept mounted with `destroyOnHidden={false}` keeps its first place).

const LAYERS = ".ant-drawer.ant-drawer-open, .ant-modal-root";
const POPUPS = [
  ".ant-select-dropdown:not(.ant-select-dropdown-hidden)",
  ".ant-picker-dropdown:not(.ant-picker-dropdown-hidden)",
  ".ant-dropdown:not(.ant-dropdown-hidden)",
].join(", ");

// A Modal root stays in the DOM after it closes, with its wrap hidden.
const isShown = (layer: Element) => {
  const wrap = layer.classList.contains("ant-modal-root")
    ? layer.querySelector<HTMLElement>(".ant-modal-wrap")
    : (layer as HTMLElement);
  return wrap !== null && wrap.style.display !== "none";
};

/** True when nothing is open over the layer with this root class. */
export function isTopLayer(rootClass: string): boolean {
  if (document.querySelector(POPUPS)) return false;
  const shown = Array.from(document.querySelectorAll(LAYERS)).filter(isShown);
  return shown[shown.length - 1]?.classList.contains(rootClass) ?? true;
}
