export type BlueMode = "light" | "dark";
export function setBlueMode(element: HTMLElement, mode: BlueMode): void {
  element.dataset.blueTheme = mode;
}
