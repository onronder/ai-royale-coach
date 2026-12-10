export const DISCLAIMER_STRIP_HEIGHT = 44;

/** Draws the Supercell fan-content notice as small wrapped text in a strip at the bottom of a share image. */
export function drawDisclaimer(ctx: CanvasRenderingContext2D, text: string, width: number, top: number) {
  const line = text.split('\n')[0];
  ctx.save();
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, top, width, DISCLAIMER_STRIP_HEIGHT);
  ctx.font = '8px system-ui, sans-serif';
  ctx.fillStyle = '#D1D5DB';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const words = line.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width > width - 16 && cur) { lines.push(cur); cur = w; } else cur = next;
  }
  if (cur) lines.push(cur);
  const lh = 10;
  const startY = top + (DISCLAIMER_STRIP_HEIGHT - lines.length * lh) / 2;
  lines.forEach((l, i) => ctx.fillText(l, width / 2, startY + i * lh));
  ctx.restore();
}
