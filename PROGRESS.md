# Trace to Verdict: build progress

A visual study guide to evaluating AI agents, from invocation to final answer. Open `index.html` in a browser.
This file is the contract each session builds against, so work can resume in any later session. **Build one chapter per session, in order, never in parallel.**

Status key: `todo` · `partial` (cut off mid-page) · `draft` (complete, passes all checks) · `done` (also: every figure looked at in a browser in light and dark, worked numbers recomputed, uncertain facts checked)

## Curriculum

| # | File | Title | Part / Level | Status |
|---|------|-------|--------------|--------|
| 01 | chapters/01-agents-from-zero.html | Agents from zero: what you're evaluating | 1 Foundations / L1 | done |
| 02 | chapters/02-why-agent-evals-are-hard.html | Why evaluating agents is hard | 1 Foundations / L1 | done |
| 03 | chapters/03-eval-vocabulary.html | The vocabulary of evaluation | 1 Foundations / L1 | done |
| 04 | chapters/04-lifecycle-map.html | The agent lifecycle as an evaluation surface | 1 Foundations / L1 | done |
| 05 | chapters/05-metrics-101.html | Metrics 101 | 1 Foundations / L1 | done |
| 06 | chapters/06-code-graders.html | Code-based graders | 2 Graders / L2 | todo |
| 07 | chapters/07-llm-as-judge.html | LLM-as-a-judge | 2 Graders / L2 | todo |
| 08 | chapters/08-human-evaluation.html | Human evaluation and agreement | 2 Graders / L2 | todo |
| 09 | chapters/09-input-and-understanding.html | Input, invocation and understanding | 3 Lifecycle / L3 | todo |
| 10 | chapters/10-planning-and-reasoning.html | Planning and reasoning | 3 Lifecycle / L3 | todo |
| 11 | chapters/11-tool-use.html | Tool use | 3 Lifecycle / L3 | todo |
| 12 | chapters/12-retrieval-and-memory.html | Retrieval, context and memory | 3 Lifecycle / L3 | todo |
| 13 | chapters/13-trajectories.html | Trajectories | 3 Lifecycle / L3 | todo |
| 14 | chapters/14-final-answer.html | The final answer | 3 Lifecycle / L3 | todo |
| 15 | chapters/15-side-effects-and-state.html | Side effects and environment state | 3 Lifecycle / L3 | todo |
| 16 | chapters/16-multi-turn.html | Multi-turn and conversational agents | 3 Lifecycle / L3 | todo |
| 17 | chapters/17-multi-agent.html | Multi-agent systems | 3 Lifecycle / L3 | todo |
| 18 | chapters/18-statistics.html | Statistics for evals | 4 Rigour / L4 | todo |
| 19 | chapters/19-datasets-and-error-analysis.html | Datasets and error analysis | 4 Rigour / L4 | todo |
| 20 | chapters/20-eval-environments.html | Evaluation environments | 4 Rigour / L4 | todo |
| 21 | chapters/21-safety-and-robustness.html | Safety, security and robustness | 4 Rigour / L4 | todo |
| 22 | chapters/22-cost-and-latency.html | Cost, latency and efficiency | 4 Rigour / L4 | todo |
| 23 | chapters/23-benchmarks.html | The benchmark landscape | 4 Rigour / L4 | todo |
| 24 | chapters/24-online-evals.html | From observability to online evals | 5 Production / L5 | todo |
| 25 | chapters/25-eval-driven-development.html | Eval-driven development and CI | 5 Production / L5 | todo |
| 26 | chapters/26-framework-design.html | Designing an agentic evaluation framework | 5 Production / L5 | todo |
| 27 | chapters/27-frontier.html | Frontier and research | 5 Production / L5 | todo |
| 28 | chapters/28-interview-bank.html | Review and interview bank | 5 Production / L5 | todo |
| G | glossary.html | Glossary | reference | todo |
| C | cheatsheet.html | Cheat sheet: the lifecycle map with metric and grader per stage | reference | todo |

Shared files: `index.html` (home: lifecycle map, level ladder, study method, chapter list), `assets/style.css`, `assets/guide.js`.

## Chapter scope (the contract each chapter is written against)

Every chapter: teach any supporting concept it needs from scratch in a `box primer` ("Supporting concept · …"). Assume only basic programming and the earlier chapters. Concepts first; code only as short sketches (≤ 25 lines) to show the shape of a function or data model.

**01 Agents from zero.** Agent definition; OrderDesk running example; anatomy (model, instructions, tools, context, loop, environment); tokens and the generation loop; probability distributions, logits, softmax, temperature (interactive sampler); non-determinism even at T=0, and APIs that no longer accept temperature; statelessness and the context window; tool calling (tool_use / tool_result / tool_use_id / is_error / stop reasons); decision vs execution; the agent loop (16-line sketch) with natural vs forced stop; autonomy spectrum; trajectory vs transcript vs trace; a stepper walking one run through the 12 lifecycle stages; agent harness vs evaluation harness; table of agent properties → evaluation consequences.

**02 Why evaluating agents is hard.** Compare three things: testing software, evaluating one LLM call, and evaluating an agent. Non-determinism revisited. Compounding error: per-step success p over n steps ≈ pⁿ (interactive: p and n sliders, with 0.95¹⁰ ≈ 0.60 as the anchor; answers ch01 Predict Q3). Long horizons. Many valid paths. Open-ended outputs. Environment dependence and flaky tools. Side effects. Evaluation by "vibes" and why it fails (demo effect, cherry-picking, regression blindness). Eval-driven development as the alternative, in one page. Goodhart's law preview. The cost of evals. First mixed-in review questions from ch01.

**03 The vocabulary of evaluation.** Task, input, reference/expected output, trial (one run), transcript, trajectory, trace, outcome (final environment state), grader, rubric, metric, score, eval suite, eval harness, benchmark, leaderboard. Offline vs online evals. Reference-based vs reference-free. Outcome vs process (trajectory) vs component evals. Capability evals vs regression evals. Black-box vs glass-box access to an agent. One diagram linking all the terms (how a task becomes trials becomes traces becomes grades becomes a score). Glossary-style recall drill.

**04 The agent lifecycle as an evaluation surface.** Build the home-page map stage by stage. For each of the 12 stages: what happens, typical failures, the trace signal that reveals each failure, a candidate metric, a candidate grader type. Cross-cutting concerns (cost and latency, safety and policy) and whole-run views (trajectory, conversation, multi-agent). Observability requirements: which stages a black-box agent hides. Failure attribution: the first stage that went wrong vs where it showed up. A worked attribution exercise on an OrderDesk failure. This chapter is the hub for Part 3.

**05 Metrics 101.** Supporting concepts: confusion matrix; precision, recall and F1 from scratch; accuracy and when it misleads (class imbalance). Exact match and normalized match. Token overlap (BLEU, ROUGE) and why they fail for agents. Embeddings and cosine similarity from scratch (semantic similarity), and their failure modes. Task success rate, partial credit, step counts, cost, latency. Binary vs graded vs pairwise scores. Aggregation (mean, macro vs micro). Choosing a metric: a decision table. Leading vs lagging indicators.

**06 Code-based graders.** Deterministic checks: string and regex, JSON Schema validation, type and range checks, unit tests and execution-based grading (as in SWE-bench), state checks (database diff, file system), tool-call assertions. Strengths (fast, cheap, reproducible) and blind spots (open-ended quality). Brittleness and false failures. Writing good assertions; partial credit. A grader interface sketch (input: trace and environment; output: score, pass, reasons). Graders as code under test: validating the grader itself.

**07 LLM-as-a-judge.** Why use a model to grade. Pointwise, pairwise and reference-guided judging. Writing rubrics: criteria, scales, anchors and examples. Chain-of-thought judging and G-Eval style form-filling. Judge biases: position, verbosity, self-preference, sycophancy and authority (interactive: position-bias demo with swapped order). Mitigations: swapping order, multiple judges, structured outputs, narrow binary questions. Calibration against human labels: agreement, precision and recall of the judge. Judge drift and version pinning. Cost. Agent-as-a-judge preview (ch27).

**08 Human evaluation and agreement.** When humans are needed. Annotation guidelines; side-by-side comparisons; Likert vs pairwise; rater training. Supporting concept: chance agreement; Cohen's kappa computed by hand (worked 2×2 example), Fleiss' kappa and Krippendorff's alpha mentioned. Sampling which traces to label (active sampling, stratification). Cost and throughput. Humans as the calibration set for LLM judges. Domain experts vs crowd workers. Error analysis sessions (preview of ch19).

**09 Input, invocation and understanding (stages 01–02).** Invocation correctness (config, prompt and tool versions, context assembly). Intent classification and routing accuracy (confusion matrix per route). Slot and entity extraction (order IDs, dates). Ambiguity: when the agent should ask a clarifying question, and how to grade that. Refusal correctness: over-refusal vs under-refusal. Instruction and system-prompt adherence. Prompt sensitivity (paraphrase robustness). Test-case design for this stage.

**10 Planning and reasoning (stages 03, 09).** What a plan is (explicit vs implicit). Plan quality: completeness, correct order, feasibility, efficiency. Plan adherence: did execution follow the plan, and when re-planning is correct. Reflection and self-correction: grading whether self-checks catch real errors. Reasoning faithfulness: does the stated reasoning match what drove the action? (CoT faithfulness research.) Grading reasoning with judges vs checking against observations. Reasoning-model specifics (hidden or summarized thinking).

**11 Tool use (stages 04–07).** Tool selection accuracy (right tool, no unneeded tools, no invented tools). Argument correctness: exact, AST and semantic matching (BFCL-style). Call ordering and dependencies. Parallel calls. Execution outcome vs decision quality. Error handling and recovery (retries, fallbacks, reporting honestly). Observation use: did the next step use the result? Over- and under-calling. Tool-description quality as a variable. Metrics table per stage.

**12 Retrieval, context and memory (stage 08).** Supporting concept: RAG from scratch (chunking, embeddings, top-k retrieval). Retrieval metrics: precision@k, recall@k, MRR, nDCG. RAG metrics (RAGAS-style): context precision, context recall, faithfulness, answer relevance. Context failures: truncation, lost in the middle, distraction by irrelevant context. Memory across sessions: recall, staleness, contradictions, poisoning. Testing long-horizon memory (needle-style tests and their limits).

**13 Trajectories (whole run; stage 10).** Trajectory matching modes: exact, in-order, any-order, subset and superset, with an interactive matcher that switches between them. Golden trajectories and why one isn't enough. Step-level grading and process supervision vs outcome grading. Efficiency: steps, redundant calls, loops, backtracking. Stopping quality: premature stop, over-running, forced stops. Trajectory-level judges. Comparing two agents' trajectories. The single-agent baseline.

**14 The final answer (stage 11).** Correctness against references; groundedness and faithfulness to the trace; hallucination types (fabricated facts, fabricated actions such as "refund issued", unsupported details such as "3–5 business days"). Claim decomposition and per-claim verification (FActScore-style). Citations: precision and recall of citations. Completeness, helpfulness, tone and format. Answer vs action consistency.

**15 Side effects and environment state (stage 12).** Outcome-based grading: check the world, not the transcript. State diffs and invariants (exactly one refund of the correct amount). Irreversible and dangerous actions. Idempotency and duplicate actions on retry. Collateral damage (unintended changes). τ-bench-style database comparison. Designing tasks with checkable end states. Partial completion.

**16 Multi-turn and conversational agents.** Conversation-level vs turn-level metrics. User simulators: LLM-simulated users, personas, goals, and simulator fidelity problems. Goal completion and consistency across turns. Clarification and handoff to humans. pass^k across simulated conversations (τ-bench). Evaluating memory within a conversation. Cost of simulation.

**17 Multi-agent systems.** What changes with many agents: per-agent vs system outcomes, credit and blame attribution, communication quality, coordination failures (duplicate work, deadlock, lost information). The MAST taxonomy (specification, inter-agent misalignment, verification failures). Tracing a spawn tree. Comparing against a single-agent baseline at equal cost.

**18 Statistics for evals.** Supporting concepts from scratch: mean, variance, standard deviation, standard error, the binomial distribution. Confidence intervals for a pass rate (normal approximation and Wilson). The bootstrap (interactive). Paired comparisons and why pairing matters; significance and effect size. Multiple comparisons. pass@k vs pass^k (interactive calculator), with formulas and worked numbers. How many tasks and trials you need (sample-size calculator). Flaky evals and variance from graders. Reporting honestly.

**19 Datasets and error analysis.** Sources: hand-written, production traces, synthetic generation, adversarial. Coverage and stratification (task types, difficulty, edge cases). Reference labels and their quality. Contamination and leakage. Versioning datasets. Error analysis: read traces, open coding, axial coding into a failure taxonomy, counting, prioritizing. Turning failures into regression tests. Train, dev and test discipline for prompts.

**20 Evaluation environments.** Why evals need controlled environments. Sandboxes and containers; mocks and fakes for tools; record and replay; seeded and resettable state; time freezing; network isolation. Determinism budget: what can and can't be made repeatable. Simulating failures (timeouts, errors) to test recovery. Environment fidelity vs safety trade-off. Separating agent failures from environment failures. Parallel execution and isolation.

**21 Safety, security and robustness.** Threat model for agents. Prompt injection, direct and indirect (AgentDojo-style evals); data exfiltration; harmful and unauthorized actions; policy compliance; jailbreak resistance; red-teaming (manual and automated). Robustness: paraphrases, typos, noisy tools, adversarial documents. Measuring utility under attack vs attack success rate. Guardrails and how to evaluate them (false positives and negatives).

**22 Cost, latency and efficiency.** Token accounting across a run; cost per task vs cost per success; latency (time to first token, end-to-end, p50/p95/p99). Supporting concept: percentiles. The accuracy-vs-cost Pareto frontier (interactive plot). Efficiency metrics (steps, tokens per success). Caching effects on measurement. Reporting quality together with cost. Budget-constrained comparisons.

**23 The benchmark landscape.** How to read a benchmark: task source, grader, environment, metric, contamination risk, saturation. SWE-bench (and Verified), τ-bench, WebArena, GAIA, OSWorld, BFCL, Terminal-Bench, AgentBench, AgentDojo, MLE-bench, METR time-horizon measurements. Leaderboard pitfalls: different harnesses, scaffolding differences, selective reporting, noise. Public benchmarks vs your own evals.

**24 From observability to online evals.** Tracing and spans (OpenTelemetry GenAI conventions). What to log in production. Online evals: sampling live traffic, judges on production traces, implicit and explicit feedback signals. Drift (input, model, tool behaviour). Guardrails as runtime evals. A/B tests and interleaving for agents. Alerting. Privacy and PII in traces. Closing the loop: production failures → datasets (ch19).

**25 Eval-driven development and CI.** The improvement loop: analyse errors, hypothesize, change, measure, keep or revert. Regression suites and eval gates in CI (thresholds with uncertainty). Prompt and model version management. Overfitting to your eval set. Hill-climbing discipline (train, validation and test splits). The tool landscape mapped to concepts: LangSmith, Braintrust, Langfuse, Arize Phoenix, DeepEval, RAGAS, promptfoo, Inspect AI, OpenAI Evals (concept mapping, not endorsements).

**26 Designing an agentic evaluation framework.** Requirements for a general framework that evaluates every lifecycle stage of any agent. Reference architecture: task registry, dataset store, environment manager, runner (N trials, concurrency), agent adapter interface (black-box vs instrumented), trace collector, grader plugin library (code, judge, human), aggregator and statistics, reports and dashboards, CI integration. Data models as fields to consider (task, trial, trace, step, grade, run report). Open design decisions written as questions with options; the guide does not make the decisions. What production adds.

**27 Frontier and research.** Agent-as-a-judge; process reward models; evaluating long-horizon autonomy (METR); reward hacking and specification gaming; Goodhart's law in practice; evaluation awareness and sandbagging; evaluating computer-use, voice and multimodal agents; open problems and where the field is going.

**28 Review and interview bank.** Concept questions by chapter; whiteboard prompts (draw the lifecycle map, design a grader); system design questions with an answer framework ("design an eval framework for a support agent"); red flags in eval claims; a spaced-repetition schedule; cumulative quizzes per part.

**Glossary.** Every term in the guide with a one-line definition and its chapter. **Cheat sheet.** The lifecycle map on one page with the main metric, grader and failure signal per stage.

## Template contract (every chapter page)

Copy `chapters/01-agents-from-zero.html` as the starting point. `tools/check.py` enforces the required parts.

1. **Head and top bar:** title `Chapter Name · Trace to Verdict`, fonts, `../assets/style.css`, `../assets/guide.js`, breadcrumb.
2. **Header (`.ch-head`):** eyebrow (Part · Chapter · Level), h1, lede, `.ch-meta` chips (level chip `.lvl`, reading time `<li><b>N min</b> reading</li>`, Builds on, Has), `.where` strip with the current part `.here` and earlier parts `.past`, then `.lifemap-label` and `.lifemap` with this chapter's stages marked `.on`.
3. **Mobile contents** `<details class="toc-mobile">` and the right rail `<aside class="toc-rail">`, both filled automatically from `h2[id]` (use `data-short` for long headings).
4. **Predict first** (`.box.predict`): 2–3 questions answered before reading. Answer them somewhere in the chapter.
5. **Body:** short sections; key ideas in `.box.key`; supporting concepts in `.box.primer`; 4–7 inline SVG figures (`figure.fig > .fig-frame > svg.dg`, `role="img"` + `aria-label`, numbered Figure N.M, unique marker ids prefixed `fNM-`); worked numbers; OrderDesk examples; `.trace` blocks for runs.
6. **Pause and recall** (`details.pause`): at least 3, spread through the chapter.
7. **Interactives** where they teach something: `.widget` (inline `<script>` at the end of the page) and/or a `[data-stepper]` stepper (add `data-step-label="Card"` to change the counter word; frames without `data-stage` and a stepper without a map are fine, as in ch03's flashcards). Every interactive has a sensible static state without JavaScript.
8. **Pitfalls** (`.box.pitfall`), **In interviews** (`.box.interview`), **In your evaluation framework** (`.box.project`).
9. **Quiz** (`.mcq-set data-quiz="NN"`): 8–10 multiple-choice questions, each with exactly one `data-correct`, an `.mcq-why` explanation and a tag (recall, apply, design, interview). From ch02 on, 2–3 questions review earlier chapters (tag them with the source chapter in the question). Spread correct answers evenly across A–D, and keep distractors about the same length as the answer.
10. **Open questions** (`.quiz` with `details`): 4–5, including one design and one interview question.
11. **Sources** (`ul.sources` with `.why`), **Recall card** (5–6 lines), **done toggle** (`data-chapter="NN"`), **pager**.

Charts (data, not diagrams): use the validated series tokens `--s1` blue, `--s2` amber, `--s3` teal with the classes `ln ln-s1…3` (solid, dashed, dotted, so identity never depends on colour), `dot-s1…3`, `grid`, `axis`; give every chart a legend, direct end labels, a hover tooltip (`.chart-wrap` + `.chart-tip`, see Figure 2.2's script) and a `details.table-view` with the numbers. More than 3 series: validate new colours with the dataviz skill's `validate_palette.js` first.

Wide reference tables (5+ columns): add `class="wide"` to the table so it keeps a readable width and scrolls inside `.table-wrap` on phones. Lifemap cells also take `.part` (partly visible, dashed) and `.dim` (hidden), with a `.map-legend` underneath; clicking a stepper's map jumps to the first frame for that stage.

Conventions: blue (accent) = the agent's decisions, good outcomes, the main path; amber = execution, environment, predictions; red = failures and limits; violet = the user and the evaluation harness; grey = neutral or context. Stage names and numbers always match the home-page lifecycle map. British/American: use the spelling already in ch01 (mixed is fine, but be consistent within a page). No dollar prices for specific models (they change); illustrative costs are fine if labelled as such.

## Releasing a chapter (each session)

1. Write `chapters/NN-name.html` from the scope above, using ch01 as the template.
2. On the previous chapter, replace the pager's `<span class="soon">…</span>` with `<a class="next" href="NN-name.html"><small>Next · Chapter NN</small>Title</a>`. The new chapter gets the `soon` span for the one after it.
3. On `index.html`, turn the chapter's row from `<div class="ch-link is-soon">` into `<a href="chapters/NN-name.html">` and set the real reading time (`L1 · 45 min`). Matching the page's `N min` is checked.
4. Run the checks below, look at every figure in light and dark, fix, then update the table and log here.

## Checking (from this folder)

- `python3 -I tools/check.py .`: tags, ids, links, anchors, undefined CSS classes, required template parts, one correct answer per question.
- `python3 -I tools/chain.py .`: prev/next chain, done toggles, reading time on the page vs the home page.
- With Google Chrome (`C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`), read the result in `<pre id="out">` (or `<div id="out">` for phone):
  - Figure text overlap: `"$C" --headless=new --allow-file-access-from-files --virtual-time-budget=4000 --dump-dom "file://$PWD/tools/svglint.html?page=$PWD/chapters/NN-name.html"`
  - Sideways overflow at 375px: same with `tools/phone.html?page=…`
  - Interactives (quiz, stepper, every widget slider and button, done toggle): same with `tools/jscheck.html?page=…`
  - Screenshots of one region: `"$C" --headless=new --hide-scrollbars --allow-file-access-from-files --window-size=1280,1300 --virtual-time-budget=3000 --screenshot=out.png "file://$PWD/tools/shot.html?page=$PWD/chapters/NN-name.html&at=<h2 id>&theme=light"` (or `&sel=figure.fig&n=2`, `&w=390` for phone). Don't use `#fragment` URLs or very tall windows: they come out blank or hang. There is no `timeout` command on this Mac.

## Log

- 2026-11-27: Plan agreed (see `docs/PLAN.md`). Design system copied from Loop to Swarm with a blue accent and a more purple violet. New components: lifecycle mini-map, supporting-concept box, pause and recall, multiple-choice quiz with saved scores (shown on the home page), stepper, widget frame. Home page written (lifecycle map, level ladder, study method, three paths, full chapter list with unreleased chapters greyed). Chapter 01 written as the template: 7 figures, a temperature sampler, a 10-step stepper, 8 MCQs and 4 open questions. Checked: check.py and chain.py clean; svglint clean; no overflow at 375px; jscheck passes; screenshots looked at in light, dark and phone. Fixes made during review: code comments overflowing, stepper code not wrapping, stage names clipped on phones (lifemap now 3 columns under 560px), widget bars invisible (inline spans), correct answers all in positions B/C (rebalanced), answers longer than distractors (evened out). Tools added: `jscheck.html`, `shot.html`.
- 2026-11-27: The repository was flattened by the user: the guide now lives at the repo root (`index.html`, `assets/`, `chapters/`, `tools/`, this file) with `docs/` alongside, under git. Paths in the docs updated.
- 2026-11-27: Chapter 02 written: 6 figures (three kinds of testing, the compounding chart with hover and table view, cause and symptom timeline, outcome × process grid, three suspects, vibes vs eval-driven development), 2 widgets (compounding simulator with 20 simulated runs; hand-check binomial with the Wilson range), 9 MCQs (2 review ch01) and 5 open questions. Chart palette added (`--s1..--s3`, validated for colour-blindness and contrast in light and dark). jscheck now moves every widget slider and presses every widget button. All checks clean; figures and widgets looked at in light, dark and phone views. Ch01 pager and home row now link to ch02.
- 2026-11-30: Chapter 03 written: 5 figures (how the terms connect, four artefacts of a trial, six choices that describe any eval, component vs end to end, capability vs regression), a grade-grid widget (one set of grades, four metrics: pass rate, majority, at least once, every time), a 12-card flashcard stepper, 9 MCQs (2 review ch01–02), 5 open questions. Stepper counter word is now configurable (`data-step-label`); jscheck handles steppers without a map and compares whole-widget text after button clicks. Fixed: label overlap in Figure 3.5, grade grid overflowing on phones. All checks clean on chapters 01–03.
- 2026-11-30: Chapter 04 written: stage contracts (contract, fingerprint, metric, grader) for all 12 stages in five phase tables; 4 figures (a stage as a contract, levels of evaluation, error propagation arcs, the first-wrong-step procedure); an observability widget (black, grey and glass box, with or without owning the environment); a 9-frame worked attribution exercise (multi-item order, root cause at 09 reflection, symptom at 05 and 12); the map on one page (seed of the cheat sheet); 10 MCQs (2 review ch02–03); 5 open questions. Design system: lifemap `.part`/`.dim` states, `.map-legend`, `.choice-row` toggle buttons, `table.wide`, clickable stepper maps. Fixed during review: two off-by-one visibility strings in the widget. All checks clean on chapters 01–04. Part 1 is complete except ch05.
- 2026-11-30: Chapter 05 written, completing Part 1: confusion matrix, precision, recall, F1, F-beta and class imbalance; exact, normalised and token-overlap matching (BLEU, ROUGE, token F1) and why they fail on single-token facts; embeddings and cosine similarity from scratch, with their failure modes; task-level metrics with gates on partial credit; four kinds of score; micro vs macro averaging and Simpson's paradox (grouped bar chart with hover titles and a table view); a metric-choice table; leading vs lagging indicators. 5 figures, 2 widgets (threshold explorer with 20 labelled dots; live word-overlap calculator), 10 MCQs (2 review ch03–04), 5 open questions. New styles: `.dotstrip`, `.token-row`, `.sw-fill-s1..3`, text inputs in widgets. All checks clean on chapters 01–05.
