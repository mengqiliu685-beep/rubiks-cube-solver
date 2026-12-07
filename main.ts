// Rubik's Cube solver entry for make.fun bounty "Build the best Rubik's Cube solver, 6 December 2026"
// (rubiks-cube-solver-01-run-20261206).
//
// Herbert Kociemba's two-phase algorithm, as the kit's house baseline implements it (cube.mjs, twophase.mjs),
// run twice per cube: once on the cube and once on its inverse cube; the shorter solution wins. The inverse
// cube's two-phase search often finds a shorter solution than the cube's own, because the search order and the
// subgroup interact differently with the inverted state.
//
// Deterministic: every search is cut off by a node count, never by the wall clock; no randomness, no network,
// no file reads outside /bot, /input and /output. A first solution (at most 22 moves) is always found first,
// so every instance is answered even if a longer search spends its budget.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
/** Search nodes per improvement search, per cube. Two such searches run per cube. */
const NODES = 20000000;

const invert = (cube) => {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) { inv.cp[cube.cp[i]] = i; inv.co[cube.cp[i]] = (3 - cube.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { inv.ep[cube.ep[i]] = i; inv.eo[cube.ep[i]] = cube.eo[i]; }
  return inv;
};
/** Inverse of a move list: reverse the order and invert each move (quarter <-> counter-quarter, half unchanged). */
const invMoves = (moves) => moves.slice().reverse().map((m) => (m % 3 === 1 ? m : m + (m % 3 === 0 ? 2 : -2)));

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  let best = null;
  if (cube !== null) {
    const first = solve(cube, { maxLength: 22, first: true });
    best = first.moves;
    const plain = solve(cube, { maxLength: 22, first: false, nodes: NODES });
    if (plain.moves && (!best || plain.moves.length < best.length)) best = plain.moves;
    const inv = solve(invert(cube), { maxLength: 22, first: false, nodes: NODES });
    if (inv.moves) {
      const back = invMoves(inv.moves);
      if (!best || back.length < best.length) best = back;
    }
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (best ?? []).map(moveName).join(' ') + '\n');
}
