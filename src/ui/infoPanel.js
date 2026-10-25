export function showInfoPanel(object, elements) {
  let selected = object;
  while (selected && !selected.userData?.info) selected = selected.parent;

  const info = selected?.userData?.info;
  if (!info) return false;

  elements.elInfoTitle.textContent = info.title || "Objekat";
  elements.elInfoBody.textContent = info.body || "";
  elements.elInfoMeta.textContent = info.meta || "";
  elements.elInfo.classList.remove("hidden");
  return true;
}

export function hideInfoPanel(elInfo) {
  elInfo.classList.add("hidden");
}
