# ttt-ai

![](docs/screenshot.png)

tic tac toe but with a minimax ai you cannot beat.

i wrote this because every "ai opponent" tic tac toe i ever saw online was either trivially beatable or just random. minimax on a 3x3 grid is small enough to fully solve in the browser, so on hard the best a human can do is draw. that is the whole point.

## what is in here

a 3x3 board, you play X, the computer plays O. three difficulty modes:

- easy, picks a random open cell
- medium, takes a winning move if there is one, otherwise blocks yours, otherwise random
- hard, full minimax search

there is a small "thinking" pause before the ai moves so it does not feel instant. wins, losses and draws are tracked in localStorage.

## how the math works

minimax recurses through every possible continuation of the game. the leaf score is `+10 - depth` if the ai wins, `-10 + depth` if you win, `0` for a draw. subtracting depth on a win means the ai prefers winning sooner, and adding depth on a loss means it prefers stalling defeat. on each level the ai picks the max child score and the human is assumed to pick the min. on a 3x3 grid the search tree is tiny so it runs in microseconds.

## how to run it

no build step, no dependencies.

```
cd ttt-ai
open index.html
```

or serve the folder with anything static, like `python3 -m http.server 8000`.

## stack

vanilla HTML, CSS and JavaScript. one file each.

## license

source available under PolyForm Noncommercial 1.0.0. fine for personal use, no resale.
