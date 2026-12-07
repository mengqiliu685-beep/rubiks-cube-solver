# Rubik's Cube Solver

A deterministic Rubik's Cube solver in TypeScript/JavaScript, written for the
make.fun bounty **"Build the best Rubik's Cube solver, 6 December 2026"**
(`rubiks-cube-solver-01-run-20261206`).

[![make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/mengqiliu685-beep/rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/mengqiliu685-beep/rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)

## Run

Node 22 runs `node /bot/main.ts` (erasable TypeScript only, no dependencies,
no network, no randomness, no clock). It reads `/input/<id>/cube.txt` for
every instance `i001`–`i010` and writes `/output/<id>/solution.txt` (a
space-separated move string in the half-turn metric). Outside the container
the `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` environment variables stand
in for `/input` and `/output`.

## Algorithm

Herbert Kociemba's two-phase algorithm, as the kit's house baseline
(two-phase 1.0.0) implements it, run twice per cube:

1. a first solution of at most 22 moves, so every instance is always
   answered;
2. an improvement search on the cube itself, cut off by a fixed node
   budget (20,000,000 search nodes), keeping the shortest solution found;
3. the same improvement search on the **inverse cube**, mapped back to a
   solution of the original cube (reverse the move order, invert each
   move). The inverse cube's search often finds a shorter solution than
   the cube's own, because the search order and the phase-1 subgroup
   interact differently with the inverted state.

The shorter of the two improvement searches wins. Every search is cut off
by a node count, never by the wall clock, so two runs on the same set write
byte-identical outputs.

## Practice score

On the kit's practice set this scores **702,992** of 1,000,000 (solutions
of 19, 20, 20, 20, 19, 20, 20, 18, 19 and 16 moves against pars of 16, 14,
15, 14, 16, 14, 16, 15, 15 and 15), against the house baseline's 585,405.

## Attribution

`cube.mjs` and `twophase.mjs` are the kit's house baseline, derived from
cubejs 1.3.2 (MIT, Copyright (c) 2013-2017 Petri Lehtinen and Copyright (c)
2018 Ludovic Fernandez); see `NOTICE`. `main.ts` (the driver, the inverse
cube and the node budgets) is this entry's own work, MIT licensed.
