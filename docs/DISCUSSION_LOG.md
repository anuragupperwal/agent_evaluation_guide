# Discussion log

A dated record of what was discussed and decided, so any later session can pick up the thread. The current plan is in [PLAN.md](PLAN.md).

## 2026-11-27: Planning the study guide

**Request.** Build a complete, visual, interesting study resource on agentic evaluation, covering every part of an agent's lifecycle from invocation to the final answer. It should be enough on its own for interviews, project work and research. Requirements:
- simple but technical language
- difficulty rising gradually from newbie to expert
- quizzes and recall prompts at regular intervals
- a webpage like the earlier agent swarm guide (hosting is handled separately and is out of scope)
- built in chapters across sessions because of usage limits; plan first, then build one chapter as the template once the plan is confirmed

**Context found.** The earlier guide, *Loop to Swarm*, is in `../agent_swarm/agents_visual_guide`. It has 22 chapters, a shared design system (`assets/style.css`, `assets/guide.js`), resumable tracking in `PROGRESS.md`, and checking tools (`tools/check.py`, `chain.py`, `svglint.html`, `phone.html`). Its chapter 13 covers evals only briefly. Lesson from that build: parallel chapter-writing agents ran out of budget and left 4 chapters cut off, so this guide will be built one chapter at a time.

**Proposed.** 26 chapters in 5 parts (L1–L5) organised around a lifecycle map of an agent run, plus a glossary and a cheat sheet. Each chapter has a fixed template: predict-first questions, SVG diagrams, pause-and-recall prompts, interactive widgets where they help, a quiz with questions from earlier chapters mixed in, and a recall card. The build is one chapter per session, with session 1 producing the design system, the home page and Chapter 01. Full details are in [PLAN.md](PLAN.md).

**Decided.** Save everything discussed in the `docs/` folder.

**Open at the end of the first discussion** (answered below): look, pace, code, scope.

## 2026-11-27: Decisions, and session 1 built

**Answers from the user.**
1. Look: the Loop to Swarm look works.
2. Pace: Claude decides, but it must be progressive.
3. Code: mostly concepts. A little code is fine to show the shape of functions, but the focus is evaluation concepts, design and orchestration. Any supporting concept must be taught, not assumed. The resource alone should be enough to learn everything about agentic evaluation.
4. Scope: Claude decides; it must be complete enough that nothing else is needed.

**Decided by Claude.**
- Name **Trace → Verdict**, a blue accent on the Loop to Swarm design.
- One chapter per session, in strict order of difficulty.
- **28 chapters** (up from 26). Added a from-zero agent primer as ch01, so nothing is assumed, and a chapter on evaluation environments (ch20: sandboxes, mocks, record and replay, resettable state), which a framework designer needs. Supporting concepts are taught in place, in dashed "Supporting concept" boxes.
- A running example, **OrderDesk** (a store support agent with an irreversible `issue_refund` tool), used in every chapter.
- Every quiz has 8–10 multiple-choice questions with instant feedback and saved scores. From ch02 on, each quiz mixes in questions from earlier chapters, which gives spaced review.

**Built in session 1** (then in `evals_visual_guide/`; now at the repository root):
- Shared design system (`assets/style.css`, `assets/guide.js`). New components: lifecycle mini-map, supporting-concept box, pause and recall, multiple-choice quiz with saved scores, stepper, widget frame.
- Home page (`index.html`): the lifecycle map (12 stages in 5 phases), the L1–L5 ladder, how to study, three reading paths, and the chapter list (unreleased chapters greyed out).
- **Chapter 01, "Agents from zero: what you're evaluating"**, the template for every later chapter: 7 figures, an interactive temperature sampler, a 10-step walk-through of one run across the lifecycle stages, 8 quiz questions and 4 open questions.
- `PROGRESS.md`, holding the scope contract for all 28 chapters, the template rules and the release steps, plus checking tools (`check.py`, `chain.py`, `svglint.html`, `phone.html`, and new `jscheck.html` and `shot.html`).
- Every check passes; pages were reviewed as screenshots in light, dark and phone views.

**Next:** session 2 builds Chapter 02, "Why evaluating agents is hard". Prompt: "build the next chapter".

## 2026-11-27: Session 2, Chapter 02

**Request.** "Build the next chapter."

**Noticed.** The user had moved the guide to the repository root (with `docs/` alongside) and put it under git. Work continued in the new layout, and the stale paths in PLAN.md, PROGRESS.md and this log were corrected.

**Built.** Chapter 02, "Why evaluating agents is hard" (L1, 50 min). It covers: software tests vs LLM evals vs agent evals; sources of variation and which to remove or measure; compounding errors (0.95¹⁰ ≈ 60%, plus why recovery and correlated errors break the simple formula); cause far from symptom (credit assignment); many valid paths and lucky passes (outcome × process); open-ended outputs; flaky environments and side effects ("three suspects": agent, environment, grader); evaluation by vibes (demo effect, cherry-picking, regression blindness); eval-driven development; Goodhart's law; the cost of evals. It has two interactives and a chart with hover, and its quiz is the first to mix in review questions from Chapter 01.

**Decided along the way.** A colour-blind-safe chart palette (blue, amber, teal, also told apart by dash pattern) was validated and added to the design system for all future charts.

**Next:** Chapter 03, "The vocabulary of evaluation". Prompt: "build the next chapter".
