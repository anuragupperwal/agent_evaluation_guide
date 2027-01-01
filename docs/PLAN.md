# Plan: Evalcraft, a visual study guide to agent evaluation

Status: **confirmed and in progress** (2026-11-27). Sessions 1–26 are done: the design system, the home page, and Chapters 01–26 (Parts 1–4 complete; Part 5 in progress). The guide lives at the repository root; this `docs/` folder sits next to it.

The detailed, per-chapter contract (scope of every chapter, template rules, release steps, how to run the checks) is in **`PROGRESS.md`** at the repository root. This file is the high-level plan and the decisions behind it.

The reusable method behind the whole guide (planning, curriculum design, chapter recipe, design system, figure and widget rules, content quality, tools, workflow, and every piece of feedback received) is in **[STUDY_GUIDE_PLAYBOOK.md](STUDY_GUIDE_PLAYBOOK.md)**, written so a new guide on any topic can be built from a topic description alone.

## Goal

A complete, visual, interactive study guide to evaluating AI agents across their whole lifecycle, from invocation to the final answer and its side effects. It should be thorough enough to be the only resource needed for interviews, project work and research. Language is simple but technical. Difficulty rises gradually from newbie (L1) to expert (L5). Recall questions and quizzes come at regular intervals.

It is a static website (plain HTML, CSS and JS, no build step), built chapter by chapter across sessions to stay within usage limits.

## Decisions (2026-11-27)

| Question | Decision |
|---|---|
| Look | Reuse the Loop to Swarm design system, with a **blue accent** so the two guides are clearly siblings. Name: **Trace → Verdict**, renamed **Evalcraft** on 2026-12-20 ("A craft to evaluate AI agents"; "Trace → Verdict" kept as the motto). |
| Pace | **One chapter per session**, in order, never in parallel. Difficulty strictly progressive: each chapter assumes only the ones before it. |
| Code | **Mostly concepts**: evaluation concepts, design and orchestration first. Small code sketches (≤ 25 lines) only to show the shape of a function or data model. |
| Supporting concepts | **Teach everything needed, assume nothing** beyond basic programming. Tokens, sampling, JSON Schema, embeddings, precision/recall, kappa, statistics, RAG and so on are taught where first needed, in dashed "Supporting concept" boxes. |
| Scope | Decided by Claude: 28 chapters (29 since 2026-12-30: Production incidents added, plus a practice pack) plus glossary and cheat sheet (below). Two additions over the first draft: a from-zero agent primer (ch01), and a chapter on evaluation environments (ch20), which matters for designing the framework. |

## The organising idea: a lifecycle map

Every chapter hangs off one diagram (home page, Figure 0.1). An agent run has 12 stages in 5 phases:

- **Intake:** 01 invocation, 02 understanding
- **Plan:** 03 planning
- **Act:** 04 tool choice, 05 tool arguments, 06 execution, 07 observation
- **Update:** 08 context and memory, 09 reflection
- **Finish:** 10 stopping, 11 final answer, 12 side effects

Plan, Act and Update repeat once per step. Cross-cutting at every stage: cost and latency, safety and policy. Across the whole run: trajectory, conversations, many agents. Each chapter opens with a mini-map highlighting its stages.

**Running example:** OrderDesk, a support agent for an online electronics store, with tools `lookup_order`, `search_policy`, `issue_refund` (irreversible) and `send_email`. It runs through every chapter.

## Curriculum (29 chapters, 5 levels)

| Part / Level | Chapters |
|---|---|
| **1 · Foundations · L1 Newbie** | 01 Agents from zero · 02 Why evaluating agents is hard · 03 The vocabulary of evaluation · 04 The agent lifecycle as an evaluation surface · 05 Metrics 101 |
| **2 · Graders · L2 Apprentice** | 06 Code-based graders · 07 LLM-as-a-judge · 08 Human evaluation and agreement |
| **3 · The lifecycle · L3 Practitioner** (the core) | 09 Input, invocation and understanding · 10 Planning and reasoning · 11 Tool use · 12 Retrieval, context and memory · 13 Trajectories · 14 The final answer · 15 Side effects and environment state · 16 Multi-turn and conversational agents · 17 Multi-agent systems |
| **4 · Rigour · L4 Advanced** | 18 Statistics for evals · 19 Datasets and error analysis · 20 Evaluation environments · 21 Safety, security and robustness · 22 Cost, latency and efficiency · 23 The benchmark landscape |
| **5 · Production and research · L5 Expert** | 24 From observability to online evals · 25 Eval-driven development and CI · 26 Designing an agentic evaluation framework · 27 Frontier and research · 28 Production incidents · 29 Review and interview bank |
| Reference | Glossary · Cheat sheet |

## What every chapter contains

Header with level chip, reading time, part strip and lifecycle mini-map → **Is this chapter for you?** self-check (topics linked to sections; suggests a reading path) → contents rail with the current section highlighted (scroll-spy) → **Predict first** box → short sections with 4–7 SVG figures, worked numbers and OrderDesk traces → **Supporting concept** boxes → **Pause and recall** prompts (≥ 3) → **interactive widgets or steppers** where they teach something → **Misconceptions**, **In interviews** and **In your evaluation framework** boxes → **multiple-choice quiz** (8–10 questions, instant feedback and explanation, score saved and shown on the home page; from ch02, 2–3 questions review earlier chapters) → **open questions** (4–5) → sources → **recall card** → "I can explain this" toggle → pager.

## Build schedule

- **Session 1 (done, 2026-11-27):** design system, home page, Chapter 01 as the template, PROGRESS.md, checking tools.
- **Session 2 (done, 2026-11-27):** Chapter 02, Why evaluating agents is hard.
- **Session 3 (done, 2026-11-30):** Chapter 03, The vocabulary of evaluation.
- **Session 4 (done, 2026-11-30):** Chapter 04, The agent lifecycle as an evaluation surface.
- **Session 5 (done, 2026-11-30):** Chapter 05, Metrics 101. Part 1 complete.
- **Session 6 (done, 2026-12-01):** Chapter 06, Code-based graders. Part 2 begins.
- **Session 7 (done, 2026-12-01):** Chapter 07, LLM-as-a-judge.
- **Session 8 (done, 2026-12-04):** Chapter 08, Human evaluation and agreement. Part 2 complete.
- **Session 9 (done, 2026-12-07):** Chapter 09, Input, invocation and understanding. Part 3 begins.
- **Session 10 (done, 2026-12-14):** Chapter 10, Planning and reasoning.
- **Session 11 (done, 2026-12-14):** Chapter 11, Tool use.
- **Session 12 (done, 2026-12-18):** Chapter 12, Retrieval, context and memory.
- **Session 13 (done, 2026-12-18):** Chapter 13, Trajectories.
- **Session 14 (done, 2026-12-18):** Chapter 14, The final answer.
- **Session 15 (done, 2026-12-18):** Chapter 15, Side effects and environment state.
- **Session 16 (done, 2026-12-18):** Chapter 16, Multi-turn and conversational agents.
- **Session 17 (done, 2026-12-18):** Chapter 17, Multi-agent systems (Part 3 complete).
- **Session 18 (done, 2026-12-23):** Chapter 18, Statistics for evals. Part 4 begins.
- **Session 19 (done, 2026-12-29):** Chapter 19, Datasets and error analysis.
- **Session 20 (done, 2026-12-29):** Chapter 20, Evaluation environments.
- **Session 21 (done, 2026-12-29):** Chapter 21, Safety, security and robustness.
- **Session 22 (done, 2026-12-29):** Chapter 22, Cost, latency and efficiency.
- **Session 23 (done, 2026-12-30):** Chapter 23, The benchmark landscape. Part 4 is complete.
- **Session 24 (done, 2026-12-30):** Chapter 24, From observability to online evals. Part 5 begins.
- **Session 25 (done, 2026-12-30):** Chapter 25, Eval-driven development and CI.
- **Session 26 (done, 2026-12-31):** Chapter 26, Designing an agentic evaluation framework.
- **Sessions 27–28:** chapters 27–28, one each, in order, to the "Production standard for Part 5" in `PROGRESS.md`.
- **Then:** the practice pack, the coverage check (60+ production questions, gaps filled in earlier chapters), Chapter 29 (interview bank), glossary and cheat sheet. To start one, say "build the next chapter".
- **Sessions 29–30:** glossary and cheat sheet.
- **Separate project, planned:** accounts and sync between devices, in `docs/sync/PLAN.md`. To start, say "read docs/sync/PLAN.md and do Phase 1".
- Each session: write the chapter, link it from the previous chapter and the home page, run the checks (`check.py`, `chain.py`, svglint, phone, jscheck, screenshots), update PROGRESS.md and `docs/DISCUSSION_LOG.md`.
