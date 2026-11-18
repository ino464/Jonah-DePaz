---
title: Pathfinders
year: 2026
order: 2
archive: false
featured: true
featuredOrder: 1
summary: An AI-powered visual brainstorming platform for exploring ideas as branching canvases. - IN PROGRESS
technologies:
  - JavaScript/JSX
  - Next.js
  - React
  - React Flow
  - Supabase
  - PostgreSQL
  - Groq API
links: 
  demo: https://pathfinders-six.vercel.app/  
  repository: https://github.com/ino464/Pathfinders
---

## Project Base
Pathfinders is an AI-assisted brainstorming application. The goal is to rethink conventional AI chat interface as an interactive idea graph. Users begin with a prompt, recieve AI generated directions, and expand, revisit, compare, or prune branches without losing earlier context.

We used Next.Js and React for the full-stack interface, React Flow and Dagre for the graph translating and layout, Supabase for PostgreSQL persistence, auth, and RLS, and Groq-hosted language models for generation. Server-side routes assemble the relevant graph context, validate requests, and model responses, enforce usage limits, and persist new nodes/edges transactionally; This comes togethers as a secure, stateful brainstorming tool that makes it easier to explore alternatives while persisting context. 

## Development Methodology

Pathfinders was developed by a four-person Agile team with defined roles: Lead Engineer, Product Owner, Scrum Master, and a Tester. As the Scrum Master, I organized the team's workflow, tracked progress, and keep development aligned with sprint goals. We employed user stories and GitHub issues, prioritzing features such as AI branching, graph interaction, and session persistence. 


