// Project a woven set of curved strands into a single scalable illustration.
export function artwork() {
  const project = (t, offset) => {
    const a = t * Math.PI * 2;
    const r = 91 + 22 * Math.cos(3 * a + offset);
    let x = (r + 17 * Math.cos(offset)) * Math.cos(2 * a);
    let y = (r + 17 * Math.cos(offset)) * Math.sin(2 * a);
    const z = 34 * Math.sin(3 * a + offset) + 18 * Math.sin(offset);
    const yy = y * .76 - z * .65;
    const xx = x * .94 + yy * .25;
    return [220 + xx * 1.25, 169 + yy * 1.12];
  };
  const strands = Array.from({ length: 76 }, (_, i) => {
    const offset = i / 76 * Math.PI * 2;
    const points = Array.from({ length: 241 }, (_, j) => project(j / 240, offset));
    const d = points.map(([x,y], j) => `${j ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + 'Z';
    return `<path d="${d}" opacity="${(.38 + .58 * (1 + Math.sin(offset)) / 2).toFixed(2)}"/>`;
  }).join('');
  return `<svg class="art-svg" viewBox="0 0 440 350" role="img" aria-label="Ilustrasi pita biru tiga dimensi">
    <defs><linearGradient id="strand" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b8f6ff"/><stop offset=".35" stop-color="#48c9ff"/><stop offset=".7" stop-color="#5483ff"/><stop offset="1" stop-color="#8e96ff"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <g class="strands-glow" fill="none" stroke="#328dff" stroke-width="2" filter="url(#glow)" opacity=".48">${strands}</g>
    <g fill="none" stroke="url(#strand)" stroke-width=".86">${strands}</g>
  </svg>`;
}
