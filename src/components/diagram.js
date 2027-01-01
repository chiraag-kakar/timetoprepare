/**
 * Draws the boxes and arrows that a lesson describes in a ```diagram or ```classes fence:
 *   app (0,0) App            a box in column 0, row 0
 *   app -> db                an arrow. In ```classes: has, is, uses
 */
import { html } from '../lib/html.js';

const WIDTH = 360;
const ROW_HEIGHT = 74;
const STYLES = {
  diagram: { columns: 4, halfWidth: 41, arrowTip: 6, start: { x: 41, y: 19 }, end: { x: 45, y: 23 } },
  classes: { columns: 3, halfWidth: 51, arrowTip: 8, start: { x: 52, y: 20 }, end: { x: 52, y: 20 } },
};
const WORDS = { '->': 'to', has: 'has', is: 'is a kind of', uses: 'uses' };
let count = 0;

function parse(source) {
  const boxes = [];
  const arrows = [];
  for (const line of source.split('\n')) {
    const box = line.match(/^(\w+) \((\d+),(\d+)\) (.+)$/);
    if (box) boxes.push({ id: box[1], column: Number(box[2]), row: Number(box[3]), name: box[4] });
    else {
      const [from, kind, to] = line.split(' ');
      arrows.push({ from, kind, to });
    }
  }
  return { boxes, arrows };
}

/** Where a line from the centre of one box to another crosses the border of a box of this size. */
function borderPoint(from, to, size) {
  const dx = to.x - from.x || 1e-6;
  const dy = to.y - from.y || 1e-6;
  const part = Math.min(size.x / Math.abs(dx), size.y / Math.abs(dy));
  return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
}

const arrowHead = (id, tip) =>
  html`<marker id="${id}-arrow" viewBox="0 0 8 8" refX="${tip}" refY="4" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z"/></marker>`;
const classHeads = id =>
  html`<marker id="${id}-is" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto"><path class="triangle" d="M1 1L11 6L1 11z"/></marker><marker id="${id}-has" viewBox="0 0 14 8" refX="0" refY="4" markerWidth="14" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 4L7 0L14 4L7 8z"/></marker>`;

function draw(source, type) {
  const style = STYLES[type];
  const { boxes, arrows } = parse(source);
  const id = `drawing-${++count}`;
  const columnWidth = WIDTH / style.columns;
  const centres = Object.fromEntries(
    boxes.map(box => [box.id, { x: box.column * columnWidth + columnWidth / 2, y: box.row * ROW_HEIGHT + 38 }]),
  );
  const nameOf = boxId => boxes.find(box => box.id === boxId).name;
  const columns = boxes.map(box => box.column);
  const left = ((Math.min(...columns) + Math.max(...columns) + 1 - style.columns) * columnWidth) / 2;
  const height = (Math.max(...boxes.map(box => box.row)) + 1) * ROW_HEIGHT + 4;

  const line = ({ from, kind, to }) => {
    const start = borderPoint(centres[from], centres[to], style.start);
    const end = borderPoint(centres[to], centres[from], style.end);
    const marker = kind === 'has' ? html`marker-start="url(#${id}-has)"` : html`marker-end="url(#${id}-${kind === 'is' ? 'is' : 'arrow'})"`;
    return html`<line x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}" ${marker}${kind === 'uses' && html` class="is-dashed"`}/>`;
  };
  const box = ({ id: boxId, name }) => {
    const { x, y } = centres[boxId];
    return html`<g><rect x="${x - style.halfWidth}" y="${y - 19}" width="${style.halfWidth * 2}" height="38" rx="10"/><text x="${x}" y="${y + 4.5}">${name}</text></g>`;
  };
  const spoken = arrows.map(({ from, kind, to }) => `${nameOf(from)} ${WORDS[kind]} ${nameOf(to)}`).join('; ');

  return html`<figure class="diagram">
    <svg viewBox="${left} 0 ${WIDTH} ${height}" role="img" aria-label="Drawing. ${spoken}"><defs>${arrowHead(id, style.arrowTip)}${type === 'classes' && classHeads(id)}</defs>${arrows.map(line)}${boxes.map(box)}</svg>
    ${type === 'classes' && html`<figcaption><span>◆ has</span><span>▷ is a kind of</span><span>┄ uses</span></figcaption>`}
  </figure>`;
}

export const diagram = source => draw(source, 'diagram');
export const classDiagram = source => draw(source, 'classes');
