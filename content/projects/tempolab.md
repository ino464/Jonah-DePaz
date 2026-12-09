---
title: TempoLab
year: 2026
order: 4
archive: false
featured: false
featuredOrder: 1
summary: A chess copilot that analyzes games with Stockfish, provides studies, and explains moves like a coach
technologies:
  - Next.js
  - TypeScript
  - Tailwind CSS
  - Python 
  - FastAPI
  - Stockfish
  - DeepSeek API
  - SQLite
  - Fly.io
  - Vercel
links:
  demo: https://tempolab.jonahdepaz.com/
  repository: https://github.com/ino464/TempoLab
---

TempoLab was very fun to build. 

The philosophy of this project is to provide certified sources to each claim. 


## How it works

TempoLab takes the PGN of a chess game. Stockfish analyzes every position and labels each move as a blunder, mistake, good, great or brilliant, based on how much winning chance it gained or lost.

When the player presses "Get coaching" on a move, TempoLab gathers evidence for that position:

Master Games: RAG retrieved from about 79,000 games between 2550+ players, matched exactly in the opening and by similarity afterwards (pieces, tactics, pawn structure and material) across 2.26 million indexed positions.

Book Passages: RAG retrieved from 520 passages from Capablanca, Lasker, Staunton and Wikibooks, chosen by keyword search on the position's themes and the move's label.

Puzzles: for mistakes, from 36,000 Lichess puzzles, matched to the same theme and the player's rating.

An AI coach (DeepSeek) then explains the move using only that evidence and Stockfish's lines. Before the note is shown, code checks it: the suggested move and line must match Stockfish, every move in the text must come from the engine's analysis, and every citation must be a source it was given. If the check fails, the coach gets one retry, and otherwise the note is hidden.

## Building this

A couple hurdles came up when building. Fly.io has a 60-second request timeout. To prevent this, I implemented streaming in my analyzing pipeline so Fly.io can see live results. Furthermore, the page shuts down by itself after a couple minutes and awakes on page open in order to prevent additional usage.

Analysis was also very slow after the first iteration. One game took about 12 minutes at first. I found the issues: The stockfish engine was being recalled per move, and every move was being analyzed as a "before" and a "after", doubling the analyzing process time. I just needed to make sure the Stockfish engine persisted through the entire game and analyzed each position once; I considered setting a time limit per move, but decided against it for deeper analysis. 

A big refactor I had to implement was the Master games only appearing in the opening. It would match openings one-to-one, but after that, it would be difficult to find exact matches. I built importance criteria based on phase of the game, weighing pieces, tactics, pawn strucutre, and material differently in the process of mastergame matching. 


