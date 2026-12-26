/** Apply a theme to a preview or any element containing themed components. */
export function setBlueTheme(element, mode) {
  if (!["light", "dark", "system"].includes(mode)) {
    throw new RangeError("Mode must be light, dark, or system");
  }
  const resolved = mode === "system"
    ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : mode;
  element.dataset.blueTheme = resolved;
  return resolved;
}
