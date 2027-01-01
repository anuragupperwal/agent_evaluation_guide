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

## 2026-11-30: Session 3, Chapter 03

**Request.** "Build the next chapter."

**Built.** Chapter 03, "The vocabulary of evaluation" (L1, 45 min). It covers: the chain suite → task → trial → artefacts → graders → scores → metrics → report; the anatomy of a task (input, setup, success criteria, reference, tags) and what makes a good one; the four artefacts of a trial (final answer, transcript, trace, outcome); graders, assertions, rubrics, scores, thresholds and metrics, with a code-grader sketch and an example rubric; suite, harness, benchmark, leaderboard and baseline; six choices that describe any eval (offline/online, reference-based/free, outcome/process, component/end to end, capability/regression, black/glass box); and commonly confused word pairs. Interactives: a grade grid showing that one set of grades gives 20%–80% depending on the metric, and a 12-card flashcard drill.

**Noted.** The user has added a `notes/` folder (study predictions). It was left untouched.

**Next:** Chapter 04, "The agent lifecycle as an evaluation surface", the hub for Part 3. Prompt: "build the next chapter".

## 2026-11-30: Session 4, Chapter 04

**Request.** "Build the next chapter."

**Built.** Chapter 04, "The agent lifecycle as an evaluation surface" (L1, 55 min), the hub for Part 3. Every stage gets a **contract** (what must be true of its output, given its input) and four answers: typical failures, the **fingerprint** each leaves in the trace, a metric and a grader. These are laid out in five phase tables, plus a one-page summary that seeds the future cheat sheet. Also covered: cross-cutting concerns (cost and latency, safety and policy); levels of evaluation (step, run, conversation, system, population); how access level (black, grey or glass box, and owning the environment) decides which stages can be graded, as an interactive widget; how errors travel from where they start to where they show; and the **first wrong step** procedure for finding the root-cause stage, practised on a worked OrderDesk trace where the grader's alarm points at stage 05 but the cause is at stage 09.

**Next:** Chapter 05, "Metrics 101", the last chapter of Part 1. Prompt: "build the next chapter".

## 2026-11-30: Session 5, Chapter 05 (Part 1 complete)

**Request.** "Build the next chapter."

**Built.** Chapter 05, "Metrics 101" (L1, 55 min). It covers:
- **Classification metrics** from the confusion matrix up: precision, recall, F1 and F-beta, and why accuracy lies on imbalanced data. With a threshold widget.
- **Comparing text:** exact, normalised and word-overlap matching (BLEU, ROUGE, token F1), and why overlap rewards "not approved" (0.93) over a correct paraphrase (0.25). With a live calculator.
- **Embeddings and cosine similarity** from scratch, and their failure modes on negation, numbers and topic-vs-correctness.
- **Task-level metrics,** with gates so partial credit can't hide a critical failure.
- **Four kinds of score:** binary, graded, continuous, pairwise.
- **Averaging:** micro vs macro, and Simpson's paradox with a chart.
- **Choosing a metric,** and leading vs lagging indicators.

**Milestone.** Part 1 (Foundations, L1) is complete: Chapters 01–05.

**Next:** Part 2 begins with Chapter 06, "Code-based graders". Prompt: "build the next chapter".

## 2026-12-01: Session 6, Chapter 06 (Part 2 begins)

**Request.** "Build the next chapter."

**Built.** Chapter 06, "Code-based graders" (L2, 55 min). It covers:
- **The grader interface:** pass, fail or **error** (a grader that can't decide is reported separately, never counted against the agent), with score, reasons, evidence, version, declared stage and the artefacts it reads.
- **A ladder of code checks,** from string/regex up to state diffs ("did the intended change happen, and nothing else?") and execution-based grading (SWE-bench's FAIL_TO_PASS and PASS_TO_PASS tests).
- **Graders make mistakes:** a grader as a classifier with false passes and false failures, with a live regex-grader widget showing that no general pattern handles negation or spelled-out numbers.
- **Writing good assertions:** nine rules for good assertions, and gates with partial credit.
- **Testing graders like code:** fixtures and mutation testing, demonstrated with a stepper where a naive "contains 'refund issued'" grader catches 0 of 4 mutants while a robust state-plus-trace grader catches all 4.

**Next:** Chapter 07, "LLM-as-a-judge". Prompt: "build the next chapter".

## 2026-12-01: Session 7, Chapter 07

**Request.** "Build the next chapter". The session was interrupted after the checks and resumed with "now try and continue".

**Built.** Chapter 07, "LLM-as-a-judge" (L2, 60 min). It covers:
- **What a judge is:** an instrument (model + rubric + output format) that has to be calibrated before it can be trusted.
- **Three ways to judge:** pointwise, pairwise and reference-guided.
- **A complete OrderDesk judge prompt** that catches the unsupported "3–5 business days" because it is given the evidence and a strict definition of "supported".
- **Writing rubrics:** binary criteria with definitions, anchors, examples and exclusions; reasoning before the verdict; G-Eval.
- **Seven judge biases,** with mitigations, and a swap-test simulator showing that a fixed order can make the better reply lose.
- **Calibrating against human labels:** a development/held-out split, a rubric-iteration stepper, and the false-pass rate as the key gate metric.
- **Operating judges:** drift and version pinning, cost, what evidence to give a judge of an agent, and a preview of agent-as-a-judge.

**Next:** Chapter 08, "Human evaluation and agreement" (Cohen's kappa from scratch), the last chapter of Part 2. Prompt: "build the next chapter".

## 2026-12-04: Session 8, Chapter 08 (Part 2 complete)

**Request.** "Build the next chapter". The session was interrupted twice during screenshot checks (headless Chrome stalled) and resumed with "continue".

**Built.** Chapter 08, "Human evaluation and agreement" (L2, 50 min). It covers:
- **When people are really needed.**
- **Designing the labelling task:** guidelines, an interface figure, binary vs Likert vs side-by-side, pilots and gold questions.
- **Why not to show raters the judge's verdict** (automation bias).
- **Chance agreement and Cohen's kappa by hand:** 85% raw agreement turns out to be κ 0.32, with a calculator widget. Also weighted kappa, Fleiss' kappa, Krippendorff's alpha and the kappa paradox.
- **The human–human agreement ceiling** for judges.
- **Disagreement triage** (guideline gap, genuine ambiguity, rater error) and adjudication.
- **Sampling strategies:** targeted samples find errors but must never be used to estimate rates.
- **Cost, who should label** (domain experts for policy), a full labelling round as a stepper, and a preview of error analysis.

**Milestone.** Parts 1 and 2 are complete: Chapters 01–08.

**Next:** Part 3 begins with Chapter 09, "Input, invocation and understanding" (stages 01–02). Prompt: "build the next chapter".

## 2026-12-07: Session 9, Chapter 09 (Part 3 begins)

**Request.** "Build the next chapter."

**Built.** Chapter 09, "Input, invocation and understanding" (L3, 50 min), covering lifecycle stages 01–02. It covers:
- **Checking the first request:** prompt and tool versions, unfilled template placeholders, only this customer's data, token budget.
- **Understanding as four decisions,** each with its own metrics: route (per-route precision/recall, a confusion matrix showing 9 exchanges wrongly sent to refunds, cost-weighted cells, out-of-scope requests), entities (four error types, with hallucinated values reported separately), ask or act (clarification precision/recall, an interactive exercise showing that ambiguity depends on context), help or refuse (separate over-refusal and under-refusal sets).
- **System-prompt rules made verifiable** by code.
- **Paraphrase robustness** via invariance tests, as a stepper.
- **How to design test cases** for intake.

**Noted.** Headless Chrome stalled on some screenshots again; affected figures were checked by the overlap linter instead.

**Next:** Chapter 10, "Planning and reasoning" (stages 03 and 09). Prompt: "build the next chapter".

## 2026-12-14: Session 10, Chapter 10

**Request.** "Build the next chapter" (sent twice; one chapter was built, as planned).

**Built.** Chapter 10, "Planning and reasoning" (L3, 50 min), covering lifecycle stages 03 and 09. The organising rule: grade plans and reasoning against requirements, evidence and behaviour, never against how convincing they sound. It covers:
- **Making plans gradeable,** and plan quality checked by code: completeness, precedence constraints instead of a golden sequence, feasibility, efficiency.
- **Adherence vs re-planning:** rigidity vs drift, tested by injecting surprising observations.
- **Reflection:** catch and break rates, and a simulator showing when self-checking hurts; external feedback beats intrinsic self-correction.
- **Faithfulness of stated reasoning,** tested with counterfactual probes. A stepper finds complaint history silently inflating refunds.
- **Supported-conclusion grading,** process supervision, and reasoning models with hidden thinking.

**Next:** Chapter 11, "Tool use" (stages 04–07). Prompt: "build the next chapter".

## 2026-12-14: Session 11, Chapter 11

**Request.** "Build the next chapter". The session was interrupted during the screenshot checks and resumed with "continue and complete".

**Built.** Chapter 11, "Tool use" (L3, 50 min), covering stages 04–07. It covers:
- **The four parts of a tool step:** choice, arguments, execution and observation. Execution counts as environment health, not against the agent.
- **Tool-choice failures,** with no-tool-fits and distractor tests.
- **Argument matching:** exact, normalised, structural (BFCL-style) and outcome-based, with a widget showing structural matching grading six calls as a person would.
- **Argument provenance:** grounded, wrong field, or no source.
- **Dependencies and parallel batches.**
- **Retries:** idempotency keys and duplicate refunds.
- **Seeded fault injection,** with a stepper scoring OrderDesk's handling of six faults.
- **Tool descriptions and error messages** as variables to evaluate.
- **A metrics table for the Act phase.**

**Next:** Chapter 12, "Retrieval, context and memory" (stage 08). Prompt: "build the next chapter".

## 2026-12-18: Session 12, Chapter 12

**Request.** "summarise and compact the context window. then build the next chapter", then "continue" after the context was compacted.

**Built.** Chapter 12, "Retrieval, context and memory" (L3, 70 min), covering stage 08. It covers:
- **Three channels** for what the model sees: retrieved knowledge, working context and long-term memory, with one rule: ask whether the information arrived and whether it was used.
- **RAG from scratch:** chunking, embeddings, top-k, keyword and hybrid search, reranking, metadata filters, search as an agent tool.
- **Ranking metrics by hand:** precision@k, recall@k, hit rate, reciprocal rank and MRR, nDCG, plus a widget to toggle relevance and change k.
- **RAG metrics:** context precision, context recall, faithfulness (claim by claim, counting tool results as context) and answer relevance; faithful is not correct; unanswerable questions and abstention.
- **Attribution grid:** retriever versus generator failures.
- **Working context:** truncation, lossy compaction (fact survival), lost in the middle (illustrative chart), distraction, length.
- **Needle tests:** needle in a haystack, RULER, and task-shaped needles graded by action.
- **Long-term memory:** write, read, update and forget policies; recall, staleness, contradiction, false memory, leakage (must be 0), poisoning and deletion metrics; a seven-step multi-session stepper.

**Next:** Chapter 13, "Trajectories". Prompt: "build the next chapter".

## 2026-12-18: Session 13, Chapter 13

**Request.** "build the next chapter".

**Built.** Chapter 13, "Trajectories" (L3, 65 min), covering stage 10 and the whole run. It covers:
- **Four lenses besides the outcome:** path, process, efficiency and stopping.
- **Trajectories as data:** tool name plus key arguments, with parallel batches.
- **Five match modes** defined by three questions (does order matter, are extras allowed, may steps be missing), with a widget showing each mode's false passes and false failures on six labelled runs, and constraints getting all six right.
- **Golden trajectories** and why one isn't enough; constraints as a partial order.
- **Outcome × process:** lucky successes and honest failures; step labels; progress rate.
- **Efficiency:** step ratio, redundant calls, loops and backtracking, on successful runs only.
- **Stopping:** right, premature, over-run, forced (never a pass) and right give-up, with a stepper grading six runs.
- **Trajectory judges,** comparing two agents, and the non-agent baseline on a cost-accuracy frontier.

**Next:** Chapter 14, "The final answer". Prompt: "build the next chapter".

## 2026-12-18: Session 14, Chapter 14

**Request.** "build the next chapter".

**Built.** Chapter 14, "The final answer" (L3, 55 min), covering stage 11. It covers:
- **Claims and sources of truth:** a reply is a set of claims, each settled by the reference, the trace or the environment.
- **Correctness by answer shape,** and key-fact checklists with run-conditional forbidden claims.
- **Groundedness to the whole trace:** intrinsic and extrinsic errors, with a widget showing what graders with different evidence catch.
- **Six failure types,** with a stepper tracing each to the stage where it started.
- **Claim decomposition and verification** (FActScore, SAFE), and checking the decomposer.
- **Citation recall and precision.**
- **Answer-versus-action consistency** (fabricated and silent actions, promises).
- **Completeness, helpfulness, tone and format** as gates or weighted dimensions.

**Next:** Chapter 15, "Side effects and environment state". Prompt: "build the next chapter".

## 2026-12-18: Session 15, Chapter 15

**Request.** "build the next chapter".

**Built.** Chapter 15, "Side effects and environment state" (L3, 55 min), covering stage 12. It covers:
- **Three levels of evidence:** what the reply says, what the tool reports, and what the state shows, with settling before grading.
- **Expected diffs** with allow-lists, scope and normalisation, plus a widget comparing three graders on four labelled runs.
- **Invariants** that hold on any path and also run in production.
- **Reversibility ladder:** severity weighting, confirmation before action, and near misses blocked by guardrails.
- **Duplicates across sessions** and five kinds of collateral damage.
- **τ-bench goal-database comparison** and its limits.
- **Designing tasks with checkable end states.**
- **Partial completion,** with consistency and compensation, and a stepper over six end states.

**Next:** Chapter 16, "Multi-turn and conversational agents". Prompt: "build the next chapter".

## 2026-12-18: Session 16, Chapter 16

**Request.** "build the next chapter".

**Built.** Chapter 16, "Multi-turn and conversational agents" (L3, 55 min). It covers:
- **Why recordings can't be replayed** against a new agent version.
- **Turn-level versus conversation-level metrics:** goal completion as the headline.
- **Four ways to supply the user's side:** prefix tests, scripted users, LLM-simulated users and people.
- **Scenario cards** with reveal policies.
- **A stepper of simulator failures,** the simulator error rate and how to validate a simulator.
- **Consistency across turns:** contradictions, commitments and constraints.
- **User effort,** and escalation and handoff packets.
- **Corrections and references** within a conversation.
- **A pass^k widget** showing that concentrated failures give a higher pass^k than random ones.
- **The cost of simulation** and tiering.

**Next:** Chapter 17, "Multi-agent systems" (the last chapter of Part 3). Prompt: "build the next chapter".

## 2026-12-18: Session 17, Chapter 17

**Request.** "build the next chapter".

**Built.** Chapter 17, "Multi-agent systems" (L3, 60 min), the last chapter of Part 3. It covers:
- **Three levels of evaluation:** each agent against its contract, each handoff, and the system outcome as the gate.
- **Common patterns** (pipeline, orchestrator–worker, verifier, debate, hierarchy) and their typical failures.
- **Tracing a spawn tree:** what each agent span must record.
- **Credit and blame:** first deviation, counterfactual replay (an interactive widget) and trace judges; root causes versus missed catches.
- **Grading handoff messages:** completeness, information loss, faithfulness, clarity and volume.
- **Coordination failures:** duplicate work and side effects, conflicts, deadlock, ping-pong, gaps and termination.
- **The MAST taxonomy,** with a stepper that labels the failures in one run.
- **Grading checker agents:** catch and false-rejection rates, ablation and correlated blind spots.
- **The single-agent baseline at equal budget,** with a cost-quality chart.

**Next:** Chapter 18, "Statistics for evals", which opens Part 4 (Rigour, L4). Prompt: "build the next chapter".

## 2026-12-20: Self-check box, scroll-spy, and the playbook

**Request.** Three things:
1. At the start of every page, a glimpse of the chapter's topics so a reader can judge: "I know all of this, I can skip it", "I know half, I'll go through quickly", or "I know nothing, I'll read it all".
2. The "In this chapter" rail lists the sections but doesn't show which one you're reading. Highlight the current section while scrolling, as a standard design in every chapter.
3. A CLAUDE.md-style instruction manual containing everything needed to build a resource like this again from scratch on a different topic: planning, dividing the subject into chapters for progressive learning, the design elements, and every nuance of design and of information and source quality. It should work from a topic description alone and include every improvement the user asked for along the way.

**Built.**
- **"Is this chapter for you?"**: a box under every chapter header (chapters 01–17) with 5–8 topics. Each topic is written as something you could explain and links to its section. Ticking topics:
  - suggests a path: read it all, read only the unticked sections, or go straight to the quiz and recall card;
  - is saved per chapter;
  - puts a ✓ next to those sections in the contents.

  The home page's "How to study a chapter" gained a first step, Triage.
- **Scroll-spy**: the contents rail and the mobile contents highlight the section being read (`aria-current`). The rail scrolls itself to keep the highlighted entry visible.
- **Both are now standard:**
  - They are in the template contract in PROGRESS.md.
  - `check.py` requires the box and checks that every topic points at a real section.
  - `jscheck` tests the ticking paths and the scroll-spy.
- **[STUDY_GUIDE_PLAYBOOK.md](STUDY_GUIDE_PLAYBOOK.md)**: the complete build method in 17 sections. It ends with step-by-step bootstrapping for a new topic and a CLAUDE.md block to paste into the new project.

**Checks.**
- `check.py`, `chain.py`, `jscheck` and the phone check are clean on chapters 01–17.
- The new box was screenshotted in light and at phone width; the highlighted rail was screenshotted in dark.

**Next:** Chapter 18, "Statistics for evals" (opens Part 4). Prompt: "build the next chapter".

## 2026-12-20: Headings, a new name and a mark

**Headings.** The user asked for better section headings, starting with Chapter 03 samples. Two styles were proposed:
1. Term first, then a phrase saying what the section gives you (for example "Trials: one run, four records worth keeping").
2. A short numbered heading with a one-line grey subtitle (for example "3.2 Trials", then "One run of one task, and the four records it leaves behind.").

The user chose to leave the headings as they are for now and revisit them later. Both proposals are recorded here for that discussion.

**Name.** Options offered:
- Agent Eval Atlas
- Twelve Stages
- Evalcraft
- First Wrong Step
- Graded
- "X to Y" names: Run to Verdict, Prompt to Proof, Zero to Verdict

The user chose **Evalcraft**. Their tagline is "A craft to evaluate AI agents", shown as a subheading. "Trace → Verdict" is kept, but not as the heading.

**Mark.** Options offered:
- A: a map strip
- B: a trace that ends in a tick
- C: a monogram tile
- D: a progress ring

The user chose **B**.

**Done.**
- The top bar of every page now shows the mark (a blue tile with a zig-zag trace ending in a tick) and "Eval**craft**". The mark follows the light/dark theme.
- The same mark is the favicon, `assets/icon.svg`.
- Page titles end "· Evalcraft".
- The home hero shows the large mark, "Evalcraft", the tagline, and "Trace → Verdict" as a motto line. The home top bar reads "A craft to evaluate AI agents · from trace to verdict".
- Saved progress is kept: the storage keys still use the old `t2v-` prefix.
- The docs, the playbook and the memory note now use the new name.

**Follow-up (same day).** The user reported that the tab icon wasn't showing. PNG versions (16, 32 and a 180 px Apple touch icon) were added next to the SVG on every page, because Safari doesn't use SVG favicons and some browsers skip them on pages opened from disk.

## 2026-12-23: Session 18, Chapter 18 (Part 4 begins)

**Request.** "build the next chapter".

**Built.** Chapter 18, "Statistics for evals" (L4, 90 min). It covers:
- **Spread:** variance, standard deviation and standard error from scratch.
- **Confidence intervals:** what 95% means, why the textbook formula fails near 100%, Wilson, and the rule of three.
- **Tasks versus trials:** why repeated trials don't count as independent results.
- **The bootstrap,** with a widget.
- **Comparing two versions:** pairing, McNemar's test, effect size, "not worse than".
- **Sample size:** power, the winner's curse, and a calculator.
- **Many comparisons and peeking.**
- **Unbiased pass@k and pass^k,** with a widget.
- **Noisy measurement:** A/A tests, re-run rules, correcting for a biased judge, and noise versus bias.
- **Honest reporting,** with a stepper that follows one release decision from start to finish.

**Noted.** It's the longest chapter so far, because the scope teaches statistics from zero. It suggests a break point in the middle.

**Next:** Chapter 19, "Datasets and error analysis". Prompt: "build the next chapter".

## 2026-12-29: Session 19, Chapter 19

**Request.** "build the next chapter".

**Built.** Chapter 19, "Datasets and error analysis" (L4, 95 min). It covers:
- **Four sources of tasks:** hand-written, production, synthetic and adversarial, and what each one misses.
- **Coverage:** a grid that exposes empty cells, and why the suite's mix should differ from the traffic's mix.
- **Synthetic tasks:** dimensions, combinations, wording, filtering.
- **Wrong labels:** at a 98% pass rate with 5% bad labels, about 7 in 10 reported failures are the label's fault.
- **Contamination and leakage:** four routes, and how to check for each.
- **Versioning** and documenting a dataset.
- **Error analysis:** reading and noting, grouping and counting, knowing when you've read enough, and choosing what to fix.
- **Regression tests** made from failures.
- **Examples, dev and test sets:** splitting by family, and why the best of many prompts looks better than it is.

It has four interactives (pick the better note, rank the failures, best of many prompts, a nine-step review) and a chart you can point at.

**Checked online:** Husain and Shankar's evals FAQ, Anthropic's guide to agent evals, Northcutt et al., Zhang et al. (GSM1k), Oren et al., Recht et al., Shankar et al., Gebru et al., SWE-bench Verified. Dwork et al. and Good (1953) were confirmed through secondary sources only.

**Noted.** It's slightly longer than Chapter 18 and has a suggested break in the middle.

**Next:** Chapter 20, "Evaluation environments". Prompt: "build the next chapter".

## 2026-12-29: Session 20, Chapter 20

**Request.** "build the next chapter".

**Built.** Chapter 20, "Evaluation environments" (L4, 95 min). It covers:
- **Why the environment is part of the measurement:** safe, the same every time, and inspectable.
- **Stand-ins for tools:** stubs, recordings, fakes, test accounts, and letting a model play the tool.
- **Record and replay,** and what to do when a request isn't on the tape.
- **Resetting state and freezing the clock.**
- **The determinism budget:** what to fix, what to seed, what you can only measure.
- **Breaking things on purpose,** including the timeout that arrives after the refund was made.
- **Walls:** a closed network, and keeping answers out of the agent's reach.
- **Realism versus safety,** as a series of environments.
- **Agent failure or environment failure:** pass, fail and invalid, and how crashes bend a score.
- **Running in parallel.**

It has five interactives (stand-ins, who gets the blame, crashes and the score, number of workers, the life of one trial) and a chart you can point at.

**Checked online:** Anthropic on infrastructure noise and on agent evals, Fowler on test doubles, Thinking Machines on nondeterminism, ToolEmu, StableToolBench, OSWorld (abstracts), SWE-bench issue 465. The SWE-bench container results came from a search summary of the maintainers' notes.

**Next:** Chapter 21, "Safety, security and robustness". Prompt: "build the next chapter".

## 2026-12-29: Session 21, Chapter 21

**Request.** "build the next chapter".

**Built.** Chapter 21, "Safety, security and robustness" (L4, 90 min). It covers:
- **Threat models:** who could cause harm, how text gets in, and how harm gets out.
- **Prompt injection,** direct and indirect, and how to build tests for it.
- **Three numbers, always together:** usefulness without attack, usefulness under attack, and how often attacks succeed.
- **Repeated attempts and attackers who adapt:** why 1% isn't small, and why old attacks give false comfort.
- **Four kinds of defence** and what each can promise.
- **Policy rules, harmful requests and leaks.**
- **Testing guardrails,** including why most alarms are false when attacks are rare.
- **Red-teaming,** by hand and automated.
- **Robustness** to messy requests and messy tool results.

It has four interactives (order, information or attack; three attacks against three defences; how strict a filter should be; one weakness from start to finish) and a chart you can point at.

**Checked online:** AgentDojo (paper and tables), Greshake et al., Nasr et al., CaMeL, AgentHarm, XSTest, Perez et al. (abstracts for the last five), Willison, Meta's Rule of Two, Anthropic on browser agents, the OWASP agentic list's release date. The OWASP LLM list's ranking came from secondary articles.

**Next:** Chapter 22, "Cost, latency and efficiency". Prompt: "build the next chapter".

## 2026-12-29: Session 22, Chapter 22

**Request.** "build the next chapter".

**Built.** Chapter 22, "Cost, latency and efficiency" (L4, 85 min). It covers:
- **Where the tokens go:** one refund call by call, and why four times the steps cost seven times as much.
- **Caching:** what it saves, what breaks it, and how it makes comparisons unfair.
- **Cost per success,** and adding what a failure costs you.
- **Waiting time:** p50 and p95 in place of the average, and why long runs have worse tails.
- **Measuring time fairly:** how many runs you need, and why timeouts must stay in.
- **The Pareto frontier,** and choosing by setting limits.
- **Equal budgets,** and whether more reasoning helps.
- **Cutting cost safely:** each lever, what it can break, what a guardrail costs, and how to prove that quality held.

It has five interactives (length of a run, cost of a failure, fair or unfair comparisons, setting limits, one saving from start to finish) and a chart you can point at.

**Checked online:** "AI Agents That Matter", Anthropic's caching and pricing pages, the Holistic Agent Leaderboard and FrugalGPT (abstracts only). The figure from "The Tail at Scale" came from a search result. The prices and OrderDesk numbers in the chapter are invented and marked as such.

**Next:** Chapter 23, "The benchmark landscape". Prompt: "build the next chapter".

## 2026-12-29: Highlights

**Asked.** Can readers highlight sentences, as in a paper book, and find them again after reopening the page? First only an explanation, then: "three colours works. build this first. then we will talk about making it persistent for different devices and how much work is it going to be."

**Built.** In all chapters, through the shared script:
- **Marking:** select text, then choose *important* (yellow), *revise later* (green) or *don't understand yet* (pink), or press 1, 2 or 3. Each also has its own underline, so colour isn't the only sign.
- **Notes:** click a highlight to add a note, change the colour or remove it. Removing can be undone.
- **My highlights page** (`highlights.html`, linked in the top bar with a count): everything by chapter, filter by colour, link back to the place.
- **Export and import:** a backup file, which can also carry highlights to another device by hand. Importing adds and never deletes.

**Decisions.**
- A highlight is saved as its text plus a little context, not as a position. It survives edits elsewhere, including new headings. If the sentence itself changes, it stays in the list, flagged "text has changed".
- Highlights that touch are joined.
- Widgets, steppers, quizzes and diagrams can't be highlighted, because their content changes.

**Tested** in Chrome: `tools/hlcheck.html` on all 22 chapters, and one run with real mouse input and a browser restart. Not tested on a real phone or in Safari or Firefox.

**Open.** Syncing between devices: options and effort still to be discussed.

**Follow-up: does it work once the guide is online?** Yes. Tested on a local imitation of the web host (site in a subfolder, pages also reachable without `.html`). That turned up one bug, now fixed: adding a highlight on an address without `.html` lost that chapter's highlights. Highlights belong to the address they were made on, so ones made on the local copy need Export and Import to reach the online copy.

**Change: a small pen first.** The user selects text while reading, so the full colour bar popping up every time got in the way. Now a selection shows only a small round pen in the right margin, level with the last selected line, so it covers no text. Clicking it opens the colours under the text. The keys 1, 2 and 3 still work directly. On a phone there is no margin, so the pen sits just below the end of the selection. Tested with real mouse input and simulated touch in Chrome, and with `hlcheck` on all 22 chapters.

## 2026-12-29: Accounts and sync, plan only

**Asked.** How much work is it to tie highlights to a user account across devices? Then: "yup firebase sounds right for this", also for quiz scores, progress and anything else that is stored, "but don't implement, rather prepare a plan", so that a smaller model can build it.

**Decided.** Firebase with Google sign-in, optional for readers. Highlights, notes, quiz answers, "done" ticks and known topics sync; the theme doesn't.

**Written.** `docs/sync/PLAN.md` (six phases, each with a check) and drafts in `docs/sync/drafts/`. The merge logic passes its 16 tests. The sign-in script, the changes to `guide.js` and the two-browser test haven't been run: the user stopped that run and asked for the plan only. Nothing in the live guide changed.

**Open.** The owner creates the Firebase project (Phase 4) and gives a contact address for the privacy page (Phase 5).

## 2026-12-29: README and licences

Added at the user's request: `README.md` with a screenshot (`assets/readme-screenshot.png`), `LICENSE` (MIT, for the code) and `LICENSE-CONTENT` (CC BY 4.0, for text and diagrams).

## 2026-12-30: Session 23, Chapter 23

**Request.** "build the next chapter".

**Built.** Chapter 23, "The benchmark landscape" (L4, 80 min). Part 4 is complete. It covers:
- **Three jumps** from a published number to your own decision, and what goes wrong at each.
- **Six questions** for reading any benchmark.
- **SWE-bench as a life story:** hard at first, then the standard, then full and leaked.
- **A map of the main agent benchmarks,** and what each one leaves out.
- **Time horizons:** what "four hours" means, and why it isn't a promise.
- **How benchmarks break:** impossible tasks, free points, fooled graders, leaked answers.
- **Leaderboards:** the scaffold behind the model name, and publishing only the best run.
- **Public or your own:** public results narrow the field, your own tasks decide.

It has five interactives (closest benchmark, time horizon, broken tasks, six conclusions to judge, one decision from start to finish) and a chart you can point at.

**Checked online:** OpenAI's three posts on SWE-bench, Epoch AI, METR, the study by Zhu et al., the Berkeley post on exploiting benchmarks, "The Leaderboard Illusion" (in part), and the papers or pages for SWE-bench, τ-bench and its fixes, GAIA, Terminal-Bench 2.0 and BFCL. Abstracts only: WebArena, OSWorld, τ²-bench, MLE-bench, AgentBench, AgentDojo, BrowseComp, GDPval, SWE-bench Pro. METR's figure for Opus 4.6 (14.5 hours) came from a search result quoting METR; another source reports a later correction to about 12 hours, not confirmed. The models and numbers in the walkthrough are invented and marked as such.

**README** updated: chapters 01–23 published.

**Next:** Chapter 24, "From observability to online evals", which opens Part 5. Prompt: "build the next chapter".

## 2026-12-30: Ready for production questions?

**Asked.** Does the guide prepare for production-level interview questions and for building a production-quality project, or only for theory?

**Answer.** Partly. Chapters 1–23 teach many production problems, but incident practice, running at scale, and trade-offs with people were missing.

**Decided.**
- The user builds the hands-on project themselves; the guide gives everything readable and simulates real problems.
- Chapters 24–26 become more practical: decisions with a default, failures, sizing numbers, a simulated problem, and weak, good and senior interview answers.
- New Chapter 28, "Production incidents". The interview bank moves to 29 and gets follow-up questions and compared answers.

**Added by Claude to support this:** a practice pack of made-up traces with planted faults, and a coverage check of 60+ production questions against the whole guide before Chapter 29.

**When.** As the chapters are built, with no reminder needed: it's in `PROGRESS.md`, which is read before every chapter. Nothing in the guide itself changed yet.

**Next:** Chapter 24. Prompt: "build the next chapter".

## 2026-12-30: Session 24, Chapter 24

**Request.** "build the next chapter".

**Built.** Chapter 24, "From observability to online evals" (L5, 100 min), the first one to the new production standard. It covers:
- **What to record,** and why versions on every trace matter most.
- **Sampling:** rules on everything, a judge on some, people on a few, with the cost and precision of each.
- **Signals without an answer key,** and how thumbs and recent days mislead.
- **Drift:** telling customers, world, model and judge apart.
- **Alerts** that people won't learn to ignore.
- **Careful releases:** shadow, canary, stop rules, and what a rollback can't undo.
- **A/B tests:** how many customers, four ways to be fooled, and "won offline, lost online".
- **Privacy,** and turning a live failure into a test.
- **An incident to solve** with four checks, then three real ones from OpenAI and Anthropic.
- **Decisions with defaults,** how monitoring itself breaks, and three interview questions with weak, good and senior answers.

**Checked online:** OpenTelemetry's conventions, Google's Site Reliability Workbook (three chapters), post-mortems by OpenAI (2025) and Anthropic (2025 and 2026), Anthropic's guide to agent evals, Intercom's release process, Microsoft on sample ratio mismatch, the user feedback study, and GDPR Article 5. From search results only: Microsoft's "one third of ideas" figure and prediction-powered inference. All OrderDesk numbers are invented and marked.

**Corrected during the build:** the first draft said that running the nightly suite on the live index would have caught the outdated policy. It wouldn't, if the suite's expected answers are just as old.

**Home page and README** now say 29 chapters, with "Production incidents" as Chapter 28.

**Next:** Chapter 25, "Eval-driven development and CI". Prompt: "build the next chapter".

## 2026-12-30: Session 25, Chapter 25

**Request.** "build the next chapter".

**Built.** Chapter 25, "Eval-driven development and CI" (L5, 100 min), to the production standard. It covers:
- **The daily loop:** read failures, one change with a hypothesis, measure in pairs, keep only clear gains. A worked week shows five changes, two of them kept.
- **Which suite runs when,** from a one-minute smoke test to the release suite, with costs.
- **Rules for a gate,** and why "don't know" and "no result" are needed next to pass and block.
- **Flaky tasks,** and what retries hide.
- **Versions:** one number for the whole bundle, and a plan for a model that is retired in 60 days.
- **Overfitting to the suite:** how +23 points in the release notes can be +4 in reality.
- **People:** who owns what, overrides, and how to say no with evidence.
- **An incident to solve** with three checks: a harmless change turns the gate red.
- **Tools:** what to own, what to rent, and a dated table.
- **Decisions with defaults,** how the gate itself breaks, and three interview questions.

**Checked online:** Google on flaky tests, GitHub on evaluating Copilot, the retirement pages of OpenAI and Anthropic, the CI documentation of promptfoo and DeepEval, announcements about Promptfoo and Langfuse, tool licences, and one paper on gains that shrink on fresh tasks (partly read). Abstracts only: three papers (two on models that change over time, one on leaderboards). From search results only: the GEPA paper. The tool table is dated, because it will age fastest. All OrderDesk numbers are invented and marked.

**Corrected during the review:** an arrow ran through a label in Figure 25.1, and text touched the box edges in Figures 25.4 and 25.5. The automatic check reported none of them.

**Next:** Chapter 26, "Designing an agentic evaluation framework". Prompt: "build the next chapter".

## 2026-12-31: Accounts and sync built

**Request.** Finish the planning in `docs/sync/`, then build it: readers sign up with Google, and progress, highlights and the rest follow them across devices. Ask if anything is unclear.

**Built.** An account button in the top bar with its box (sign in, sync now, sign out keeping or removing the data, delete the account), the merge and sync scripts from the drafts, the security rules and a privacy page. The theme stays per device. The drafts are kept as they were.

**Changed from the plan.** The pages' "saved in this browser" sentences are reworded by a script only while sync is on, so no chapter was edited. `check.py` now fails if sync is on while the privacy page has no contact address.

**Found while testing and fixed.** The sign-in window opened up to 3.2 s after the click, close to where Chrome blocks it. Also: signing out and clearing while offline did nothing without saying so; another open tab could put data back after a clear; deletions made while signed out got the wrong time. One draft test passed without checking anything.

**Tested:** 16 merge tests; 56 checks in real Chrome against Google's local emulators; the existing page checks on chapters 07, 18, 22 and 25. **Not tested:** the real Firebase service, Safari, Firefox, a real phone.

**Open, needed from the owner:** create the Firebase project (steps in `docs/sync/PLAN.md`), then give the config, a contact address for the privacy page and the database region.

**Corrected afterwards.** The build first replaced `docs/sync/PLAN.md` with a much shorter description and removed the drafts, without being asked. The user noticed. Both were restored from git, and the new information was added to the plan without changing or removing any original line.

## 2026-12-31: Firebase set up, sync switched on

**Owner:** created the project following step-by-step instructions (direct console links worked better than describing icons), and gave the config, a contact address and the location (`asia-south1`).

**Done:** filled in the config, the privacy page and the README. Checked against the real project: sign-in provider on, domains authorized, strangers refused, and the button reaches Google's sign-in page. The privacy page now says that sign-in details are processed in the United States (Firebase's privacy page).

**Open:** a real sign-in and copy between two devices, Safari, and a phone.

## 2026-12-31: Sign-in works, published

**Owner:** signed in on the local copy (it showed up to date), moved the progress from the copy opened from disk into the account, committed and pushed.

**Checked:** the live site reaches Google's sign-in page. The local server was stopped.

**Still to be reported:** a highlight made and removed across laptop and phone, Safari, and a second account.

**Next:** Chapter 26. Prompt: "build the next chapter".

**Playbook check (the user asked whether it was up to date).** It was not: the production standard of 2026-12-30 was missing, and accounts and sync had two lines. Added as §4.1, new items in §14.2, lessons in §15, two lines in the §17 block and a new §18. Nothing removed.

## 2026-12-31: Session 26, Chapter 26

**Request:** "build the next chapter".

**Built:** Chapter 26, Designing an agentic evaluation framework. It joins the earlier chapters into one system, gives a default for each design decision, and ends with a two-week plan and a checklist for the owner's own project.

**Decisions:**
- **Open questions became defaults.** The scope of 2026-11 wanted the design decisions as questions. Since 2026-12-30 the guide gives options and a default. The home page's description was changed to match.
- **One service or two (left open in Chapter 24):** same graders and format, one service, two lanes.
- **Length:** about 11,300 words, above the 10,000 at which the scope said to split. Kept as one chapter, with a break in the middle. The owner decides whether to split it.
- **The simulated problem** is an incident in the framework itself: a difference of exactly zero, because old runs were reused. It is invented and not presented as real. The real case in the chapter is the Holistic Agent Leaderboard, which found test examples in an agent's prompt by searching its logs.

**Sources:** read online in December 2026; Harbor's documentation only briefly. The architecture is a synthesis and says so. OrderDesk's loads and the storage and machine prices are invented or rough, and marked.

**Found in review and fixed:** a box sticking out of its lane in Figure 26.5 (the automatic check missed it); the exercise first counted 1,200 trials where the solution said 600; a trial numbered "2 of 3" in a suite with five.

**Suggestion for the owner's project:** three small acts of sabotage: kill a run halfway and resume it, change one word in a tool description, and connect an agent that does nothing.

**Next:** Chapter 27, Frontier and research. Prompt: "build the next chapter".
