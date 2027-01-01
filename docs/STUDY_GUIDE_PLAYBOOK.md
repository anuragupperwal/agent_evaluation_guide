# Study guide playbook

How to build a complete, visual, interactive study guide on any topic, from newbie to expert, the way *Evalcraft* (this repository; first called *Trace → Verdict*) was built. It is written for Claude (or any builder) to follow with nothing else but a topic. Everything learned while building Evalcraft is in here: the planning method, the curriculum design, the page template, the design system, the figure and widget rules, content-quality rules, the checking tools, the session workflow, and every improvement the user asked for along the way.

**To use it on a new topic:** put this file in the new project (as `CLAUDE.md`, or next to it and referenced from it), then say: *"Read the playbook and build a study guide on ⟨topic⟩."* Claude runs the intake in §2, proposes a plan, and after confirmation builds session 1. Later sessions are started with *"build the next chapter"*.

Contents:
1. What the finished guide is
2. Session 0: intake and planning
3. Designing the curriculum
4. The chapter recipe (what every chapter contains, and why)
5. Page template (HTML skeleton)
6. The design system
7. Figures (inline SVG)
8. Data charts
9. Interactives: widgets and steppers
10. Quizzes, recall and the learning loop
11. Content quality: accuracy, sources, language
12. Checking tools and QA
13. Session workflow and release steps
14. Working with the user: standing rules and feedback received
15. Lessons learned (mistakes made once, not to repeat)
16. Bootstrapping a new guide: step by step
17. A CLAUDE.md block to paste into the new project

---

## 1. What the finished guide is

- **One self-sufficient resource.** The user's words: *"after studying that I won't need anything else."* It must be enough for interviews, real project work and reading research. Completeness is the first requirement; "you decide the scope, it should just be enough".
- **Newbie to expert, strictly progressive.** Five levels (L1 Newbie → L5 Expert) in five parts. Every chapter assumes only basic programming plus the chapters before it. Any supporting concept (a bit of statistics, a data structure, a protocol) is taught where it is first needed, never assumed.
- **Simple yet technical language.** Plain sentences, real terminology, every term defined at first use.
- **Concepts first, a little code.** Code appears only as short sketches (≤ 25 lines) that show the shape of a function or data model. Design, orchestration and reasoning about trade-offs matter more than syntax.
- **Visual.** 4–7 hand-drawn inline SVG figures per chapter, plus data charts where there are numbers.
- **Active.** Predict-first questions, pause-and-recall prompts, interactive widgets and steppers, a 10-question quiz with instant feedback, open questions, a recall card. Spaced review: each quiz mixes in questions from earlier chapters.
- **A static website.** Plain HTML, CSS and JS; no build step, no framework, no external scripts. Works opened from disk (`file://`), on phones (375 px wide) and in light and dark themes. The only external resource is Google Fonts.
- **Built one chapter per session**, in order, never in parallel, with a progress file that lets any later session resume.

Evalcraft's shape, for reference: 28 chapters in 5 parts + glossary + cheat sheet; 45–70 minutes per chapter (about 4,500–7,000 words each); one running example (OrderDesk, a customer-support agent) in every chapter; one organising diagram (a 12-stage lifecycle map of an agent run) that every chapter hangs off.

---

## 2. Session 0: intake and planning

Do not build anything before the plan is confirmed. Session 0 is a conversation.

### 2.1 Find context first
- Look for an existing sibling guide (Evalcraft itself, or the earlier *Loop to Swarm* guide at `../agent_swarm/agents_visual_guide` relative to this repo). If one exists, reuse its design system and tools; the user confirmed "the swarm look works" for this one.
- Look for the user's own material on the topic (notes, outlines) and read it. Never modify the user's own folders (here: `notes/`).

### 2.2 Ask the four intake questions (one message, short options)
1. **Look:** reuse the existing design (recommended), or something new?
2. **Pace and difficulty:** progressive from zero (recommended), or start at a given level?
3. **Code:** mostly concepts with small sketches (recommended), or code-heavy?
4. **Scope:** should Claude decide the scope (recommended, aiming at "nothing else needed"), or does the user have a list?

Evalcraft's answers: same look; Claude decides pace but it must be progressive; mostly concepts with a little code, and teach every supporting concept; Claude decides scope, complete enough that nothing else is needed.

### 2.3 Propose the plan
Write `docs/PLAN.md` (goal, decisions table, organising idea, curriculum by part, what every chapter contains, build schedule) and `docs/DISCUSSION_LOG.md` (dated entries: request, context found, proposal, decisions, open questions). Present a summary and get confirmation. Expect to adjust: Evalcraft grew from 26 to 28 chapters during planning (a from-zero primer was added as chapter 01, and a chapter on evaluation environments).

### 2.4 Name, tagline and mark
Propose 4–6 names with a one-line rationale each, plus a tagline, and 3–4 ideas for the top-left mark, in text only; build nothing until the user picks. Check names against existing products before settling. What was chosen here, and why it works:
- **Name:** *Evalcraft*, a short coined word that says the subject (evaluation) and the promise (a skill you build). The working title *Trace → Verdict* was kept as the **motto**, shown as a small mono line on the home page and in the home top bar, not as the heading.
- **Tagline:** "A craft to evaluate AI agents", the subheading under the name on the home page and in the page title of the home page.
- **Mark:** a rounded tile in the accent colour with the subject's core idea drawn in two strokes: a thin zig-zag (a run's trace) ending in a bold tick (the verdict). It is inline SVG in every top bar (so it follows the theme toggle), the favicon (`assets/icon.svg` with its own `prefers-color-scheme` colours, **plus PNG copies at 16, 32 and 180 px**: Safari ignores SVG favicons and some browsers skip them on `file://` pages; render the SVG to PNG with headless Chrome `--default-background-color=00000000` and resize with `sips -z`) and a large version in the home hero. Wordmark: "Eval" in the text colour, "craft" in the accent.
- A rename later is cheap if storage keys don't depend on the name: keep the old prefix so readers' progress survives.

### 2.5 Session 1 builds the foundation
Design system (`assets/style.css`, `assets/guide.js`), home page (`index.html`), Chapter 01 as the template for all later chapters, `PROGRESS.md` (the contract), and the checking tools (`tools/`). Then every later session builds exactly one chapter.

---

## 3. Designing the curriculum

### 3.1 Find the organising idea
Pick one diagram the whole subject can hang off, and put it on the home page as Figure 0.1. Every chapter opens with a mini version of it with its own part highlighted. For agent evaluation it was the **lifecycle of one agent run**: 12 stages in 5 phases (Intake: 01 invocation, 02 understanding · Plan: 03 planning · Act: 04 tool choice, 05 arguments, 06 execution, 07 observation · Update: 08 context, 09 reflection · Finish: 10 stopping, 11 final answer, 12 side effects), with cross-cutting concerns and whole-run views.

Good organising ideas for other topics: a pipeline (data → model → deployment), a stack (hardware → OS → app), a request's path through a system, a taxonomy, a timeline. The test: can most chapters say "this chapter is about *these* cells of the map"?

### 3.2 Pick one running example
A small, concrete, realistic system used in every chapter, with specific data so numbers can be computed and stay consistent across chapters. OrderDesk: a support agent for an electronics store; tools `lookup_order`, `search_policy`, `issue_refund` (irreversible) and `send_email`; order A1042 with headphones HP-1 at 89.00 and a case CS-2 at 15.00, delivered 2026-11-20; customer C-77; policy: refunds within 30 days, paid in 5 business days. Keep a list of these canonical facts in PROGRESS.md and never contradict them. Variations (a second order, a v2 multi-agent version) are fine when they are named.

### 3.3 Levels and parts
| Part | Level | Purpose |
|---|---|---|
| 1 Foundations | L1 Newbie | from zero: what the thing is, why it is hard, vocabulary, the map, basic measures |
| 2 Core tools | L2 Apprentice | the main instruments of the field |
| 3 The map, cell by cell | L3 Practitioner | the core: one chapter per region of the organising diagram |
| 4 Rigour | L4 Advanced | statistics, datasets, environments, safety, cost, the public landscape |
| 5 Production and research | L5 Expert | running it for real, designing your own system, the frontier, an interview and review bank |
| Reference | – | glossary, cheat sheet (the map on one page) |

Rules:
- **Strict prerequisites.** Write each chapter's "Builds on" list; a chapter may only build on earlier ones. If a later concept is needed early, teach a light version in a supporting-concept box and point forward ("Chapter 18 covers this properly").
- **20–30 chapters**, each 45–70 minutes. Split anything longer.
- Start with a **from-zero primer** chapter so nothing is assumed, and end with a **review and interview bank** chapter.
- Include a **"design your own"** chapter near the end (for Evalcraft: designing an evaluation framework), written as requirements, architecture and open design questions with options; the guide informs decisions rather than making them.
- Include a **frontier and research** chapter.
- On the home page, offer **three reading paths** through the chapters for different goals (for example: build a framework; prepare for interviews; research).

### 3.4 Write a scope paragraph for every chapter before building any
In `PROGRESS.md`, one dense paragraph per chapter naming every concept it must cover, the interactives it should have, and the key sources. This is the contract the chapter is written against, months later, by a session that remembers nothing else. Example (Chapter 17): *"Multi-agent systems. What changes with many agents: per-agent vs system outcomes, credit and blame attribution, communication quality, coordination failures (duplicate work, deadlock, lost information). The MAST taxonomy. Tracing a spawn tree. Comparing against a single-agent baseline at equal cost."*

---

## 4. The chapter recipe

Every chapter has the same parts in the same order. Readers learn the rhythm; the checker enforces it.

| # | Part | What it is | Why |
|---|---|---|---|
| 1 | **Header** | eyebrow (Part · Chapter · Level), title, lede, meta chips (level, reading time, builds on, what it has), the 5-part "where" strip, the mini-map with this chapter's cells marked | orientation |
| 2 | **Is this chapter for you?** | 5–8 topics, each a thing the reader could explain, each linked to its section; ticking gives a reading path (read all / only the unticked sections / straight to the quiz and recall card) and marks known sections ✓ in the contents | lets readers who already know parts skip them (added at the user's request, 2026-12-20) |
| 3 | **Contents** | right-hand rail on wide screens, collapsible box on phones, both built from the `h2`s, with the current section highlighted while scrolling (scroll-spy) | navigation (scroll-spy added at the user's request) |
| 4 | **Predict first** | 2–3 questions answered on paper before reading, tagged "sure" or "guess"; all answered somewhere in the chapter | prediction makes the reading stick |
| 5 | **The big idea** | one or two paragraphs and a **Key idea** box with the single sentence to remember | the frame for everything after |
| 6 | **Body sections** | short `h2` sections; supporting-concept boxes; figures; worked numbers on the running example; traces or code sketches | teaching |
| 7 | **Pause and recall** | at least 3 collapsible prompts spread through the body, answer hidden until opened | retrieval practice |
| 8 | **Interactives** | 1–2 widgets and usually 1 stepper, each teaching one idea that is easier to feel than to read | play |
| 9 | **On one page** | a summary table of the chapter's metrics/methods (columns like: area, headline measure, how to grade, watch out for) | seeds the cheat sheet |
| 10 | **Misconceptions to drop** | 5–7 wrong beliefs in quotes, each with a one-line correction | unlearning |
| 11 | **In interviews** | one likely interview question with a numbered answer framework | interview prep |
| 12 | **In your project** | what this chapter means for the thing the reader will build, ending with one open design question | project work |
| 13 | **Quiz** | 10 multiple-choice questions with instant feedback and saved score; 2 review earlier chapters | testing |
| 14 | **Open questions** | 5 collapsible questions (recall, apply ×2, design, interview) with model answers | deeper practice |
| 15 | **Sources** | 6–9 real sources, each with a one-line "why read it" | research path |
| 16 | **Recall card** | 6 numbered lines that summarise the chapter | review |
| 17 | **Done toggle** | "I can explain this chapter without notes", saved; counted on the home page | self-tracking |
| 18 | **Pager** | previous and next chapter; the newest chapter's "next" is a greyed "coming soon" | flow |

Body sizes that worked: 5 figures, ~10 `h2` sections, 4,500–7,000 words. Reading time is a judgement, not a formula: about one minute per 110 words of prose, plus time for the interactives, quiz and open questions, rounded to 5 minutes and normally between 45 and 70. A chapter that teaches a whole supporting field from zero may run longer (Chapter 18, statistics: ~8,800 words, 90 min); then say so in the text and suggest a break point. Never understate the time to fit the range (actual values: 4,600 words → 50 min; 5,200 → 45 with light interactives; 5,800 → 55; 6,800 → 60–65; 7,200 → 70). The number on the page must equal the home row (chain.py).

Writing a chapter, in order: re-read its scope paragraph → list 8–10 sections and map each scope item to one → decide the 5 figures and 2 interactives → choose the quiz's answer positions in advance (see §10) → write in appended parts → self-check facts and numbers → run the tools → look at screenshots → fix → release.

---

### 4.1 Extra standard for practical chapters (added at the user's request, 2026-12-30)

The user wants to answer production-level interview questions that theory alone can't, and to build a production-quality project from the guide. Apply this to every chapter about running things for real, without being reminded:

- **Real decisions,** as a table, each with a default and its reason.
- **How it fails:** for each failure, how you'd notice it, what to do first, and the lasting fix.
- **Worked numbers** for cost, time and sample size.
- **One simulated problem** to solve, with a limited number of checks and a diagnosis to commit to.
- **At least three production interview questions,** each with a weak, a good and a senior answer and a follow-up question.
- **Real public post-mortems,** cited.

Beyond the chapters, plan: a chapter of production incidents; a **practice pack** of simulated problems (`practice/`); a **coverage check** that puts 60 or more production questions to the whole guide and fills the gaps in earlier chapters; then the interview bank, glossary and cheat sheet. The user builds their own project; the guide supplies the information and the problems.

If a reader may want this, ask about it at intake: retrofitting it costs a coverage check over every chapter.

## 5. Page template (HTML skeleton)

Copy the latest finished chapter rather than this skeleton when one exists; this is the minimal complete shape, with every part `tools/check.py` requires. `NN` is the two-digit chapter number. Replace "Evalcraft", the brand mark, the favicon and the `t2v-` storage prefix for a new guide.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Chapter Name · Evalcraft</title>
<link rel="icon" type="image/png" sizes="32x32" href="../assets/icon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="../assets/icon-16.png">
<link rel="icon" type="image/svg+xml" href="../assets/icon.svg">
<link rel="apple-touch-icon" sizes="180x180" href="../assets/icon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans+Condensed:wght@500;600&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap">
<link rel="stylesheet" href="../assets/style.css">
<script src="../assets/guide.js"></script>   <!-- in <head>, no defer: applies the saved theme before first paint -->
</head>
<body>
<header class="topbar"><div class="topbar-inner">
  <a class="brand" href="../index.html" aria-label="Evalcraft, home"><svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">…tile + trace + tick…</svg><span class="brand-name">Eval<b>craft</b></span></a>
  <div class="crumbs"><a href="../index.html">Guide</a> · Part 3 · Lifecycle · Chapter NN</div>
  <button class="theme-btn" id="theme-toggle" type="button">Dark theme</button>
</div></header>

<div class="page has-toc">
<main class="chapter">
  <header class="ch-head">
    <p class="eyebrow"><b>Part 3 · Evaluating the lifecycle</b> · Chapter NN · Level L3 · Practitioner</p>
    <h1>Chapter title</h1>
    <p class="lede">Two or three sentences: what this chapter covers and why it matters.</p>
    <ul class="ch-meta">
      <li class="lvl"><b>L3</b> Practitioner</li>
      <li><b>55 min</b> reading</li>                       <!-- must match the home page row; chain.py checks -->
      <li>Builds on: <b>Chapters 04, 13</b></li>
      <li>Has: <b>2 interactives · 10-question quiz</b></li>
    </ul>
    <ol class="where" aria-label="Where this chapter sits in the guide">
      <li class="past"><span>Part 1</span>Foundations</li> … <li class="here"><span>Part 3</span>Lifecycle</li> … <li><span>Part 5</span>Production</li>
    </ol>
    <p class="lifemap-label">Lifecycle stages in this chapter: …</p>
    <ol class="lifemap" aria-label="…"><li class="on"><span>01</span>Invocation</li> <li class="part">…</li> <li>…</li></ol>
  </header>

  <aside class="box skim" data-skim="NN" aria-label="Is this chapter for you?">
    <span class="box-label">Is this chapter for you? · 1 min</span>
    <p class="skim-lede">Tick each topic you could already explain to a colleague, with an example. You'll get a suggested path through the chapter, and ticked topics are marked in the contents.</p>
    <ul class="skim-list">
      <li><label><input type="checkbox" data-sec="section-h2-id"><span><b>Topic name.</b> What you could explain, in a few words.</span></label></li>
      <!-- 5–8 items, one per main section -->
    </ul>
    <p class="skim-out" data-skim-out>Ticked all of them? Take the <a href="#quiz">quiz</a> and read the <a href="#recall-NN">recall card</a>. Some? Read just the sections you didn't tick. None? Read it in order.</p>
  </aside>

  <details class="toc-mobile"><summary>In this chapter</summary><div data-toc></div></details>

  <div class="box predict"><span class="box-label">Predict first · 10 min</span>
    <p>Write your answers down and tag each one <em>sure</em> or <em>guess</em>.</p><ol><li>…</li></ol></div>

  <h2 id="big-idea">The big idea</h2>
  <p>…</p>
  <div class="box key"><span class="box-label">Key idea</span><p><strong>One sentence.</strong> …</p></div>

  <h2 id="some-section" data-short="Short TOC label">A longer section heading</h2>
  <div class="box primer"><span class="box-label">Supporting concept · name</span><p>…</p></div>
  <figure class="fig"><div class="fig-frame">
    <svg class="dg wide" viewBox="0 0 720 260" role="img" aria-label="Full description of what the figure shows.">…</svg>
  </div><figcaption><b>Figure NN.1</b>What to notice.</figcaption></figure>
  <details class="pause"><summary><span class="pause-label">Pause and recall</span>Question?</summary><div><p>Answer.</p></div></details>

  <!-- widget, stepper, more sections, "On one page" table -->

  <div class="box pitfall"><span class="box-label">Misconceptions to drop</span><ul><li>“…” Correction.</li></ul></div>
  <div class="box interview"><span class="box-label">In interviews</span><p><strong>“Question?”</strong></p><ol><li>…</li></ol></div>
  <div class="box project"><span class="box-label">In your evaluation framework</span><ul><li>…</li></ul></div>

  <h2 id="quiz">Quiz</h2>
  <p>Pick an answer to see whether it's right and why. The last two questions review Chapters NN−1 and NN−2.</p>
  <div class="mcq-set" data-quiz="NN">
    <div class="mcq" data-q="1">
      <p class="mcq-q"><span class="tag apply">Apply</span> Question?</p>
      <div class="mcq-opts">
        <button type="button" class="mcq-opt">Distractor</button>
        <button type="button" class="mcq-opt" data-correct>Correct answer</button>
        <button type="button" class="mcq-opt">Distractor</button>
        <button type="button" class="mcq-opt">Distractor</button>
      </div>
      <div class="mcq-why" hidden><p>Why the answer is right, and why the tempting distractor is wrong.</p></div>
    </div>
    <!-- … 10 in all; tags: recall, apply, design, interview; review questions use the tag text "From ch NN" -->
    <p class="mcq-score">Score: <b data-score>0</b> / <span data-total>10</span> <button type="button" class="btn" data-quiz-reset>Reset quiz</button></p>
  </div>

  <h2 id="check">Open questions</h2>
  <p>Answer out loud or on paper before opening each one.</p>
  <div class="quiz"><details><summary><span class="tag recall">Recall</span> …</summary><div><p>…</p></div></details></div>

  <h2 id="sources">Sources</h2>
  <ul class="sources"><li><strong>Author et al., “Title”</strong> (Venue Year).<span class="why">Why read it.</span></li></ul>

  <section class="recall-card" aria-labelledby="recall-NN">
    <h2 id="recall-NN" data-short="Recall card">Recall card</h2>
    <p class="muted small">Six lines to rehearse. If you can expand each into a minute of explanation, you know this chapter.</p>
    <ol><li>…</li></ol>
  </section>

  <div class="done"><input type="checkbox" id="done-toggle" data-chapter="NN">
    <label for="done-toggle">I can explain this chapter without notes<small>Saved in this browser only. It updates the count on the guide's home page.</small></label></div>

  <nav class="pager" aria-label="Chapter navigation">
    <a class="prev" href="NN-1-name.html"><small>Previous · Chapter NN−1</small>Title</a>
    <span class="soon"><small>Next · Chapter NN+1 · coming soon</small>Title</span>
  </nav>
</main>
<aside class="toc-rail" aria-label="On this page"><p class="toc-title">In this chapter</p><nav data-toc></nav></aside>
</div>
<script>/* this chapter's widgets, one IIFE each, each starting with `if (!el) return;` */</script>
</body>
</html>
```

The **home page** (`index.html`) has: hero with the guide's promise and a progress stat (`#progress-count`, chapters ticked as explained); the organising map as Figure 0.1 (`#lifecycle`); the level ladder L1–L5 (`#ladder`); "How to study a chapter" (`#how`: Triage, Predict, Read and pause, Mark, Play, Quiz, Explain it back, Review later); three reading paths (`#paths`); the chapter list by part (`#chapters`), one row per chapter: `<li class="ch-row" data-ch="NN"><a href="chapters/NN-name.html"><span class="ch-num">NN</span><span class="ch-name">Title</span><span class="ch-when">L3 · 55 min</span><span class="ch-desc">One line.</span></a></li>`. Unwritten chapters use `<div class="ch-link is-soon">` and `L3 · soon`. guide.js adds each chapter's quiz score and a done mark to its row.

---

## 6. The design system

All of it lives in `assets/style.css` (~1,150 lines) and `assets/guide.js` (~900 lines). Copy both from this repository; change the accent colour and the brand so sibling guides look related but distinct (Loop to Swarm → Evalcraft switched to a blue accent and a more purple violet).

### 6.1 Tokens (light; dark versions are chosen, not inverted)
```
--bg #F3F5F7   --surface #FFFFFF   --sunken #E9EDF1   --fg #15202B   --muted #556173
--line #C9D1DB   --line-soft #DFE5EB
--accent #1D5FA8 (soft #E0EBF7)   --amber #8F5500 (soft #FAEED8)
--red #A3311E (soft #F8E3DE)      --violet #7B3FA0 (soft #F2E8F7)
chart series: --s1 #1D5FA8 blue   --s2 #8F5500 amber   --s3 #008C7E teal
dark: --bg #0E1318 --surface #151C23 --sunken #1B232D --fg #E1E6EC --muted #97A2B1 --line #34404E
      --accent #7DB3F0 --amber #F0B357 --red #EF8A77 --violet #D0A2EC --s1 #5B9BE0 --s2 #C2862E --s3 #3FB0A6
```
Dark mode is defined twice: under `@media (prefers-color-scheme: dark)` guarded by `:root:not([data-theme="light"])`, and under `:root[data-theme="dark"]`, so both the system setting and the toggle work. `body` has an explicit background.

### 6.2 Type and layout
- Fonts: IBM Plex Sans (body), IBM Plex Sans Condensed (headings, big numbers), IBM Plex Mono (labels, code, eyebrows, counters). Type scale `--step--2` 0.75rem … `--step-4` 2.625rem; body 1.0625rem, line-height 1.65.
- One reading column, max 780 px, text measure 68ch. At ≥ 1120 px a sticky 240 px contents rail appears on the right; below that, the collapsible mobile contents.
- Sticky top bar (52 px): brand, breadcrumb, theme button. `scroll-padding-top` so anchors land below it.
- Phones: 16 px side gutter (respecting safe-area insets), nothing may scroll the page sideways. Wide figures scroll *inside* their frame (with a "scroll sideways →" hint); wide tables scroll inside `.table-wrap`.

### 6.3 Colour meanings (use consistently in prose, figures and boxes)
- **Blue (accent):** the main path, the system's decisions, good outcomes, key ideas.
- **Amber:** execution, the environment, predictions (the Predict box), warnings that aren't failures.
- **Red:** failures, limits, misconceptions.
- **Violet:** the user, the evaluation harness, the reader's own project.
- **Grey:** neutral context.
- Status is never colour alone: always a word or icon too.

### 6.4 Components (class names in this repo)
| Component | Markup | Notes |
|---|---|---|
| Boxes | `.box` + `.predict` (amber), `.key` (blue), `.primer` (dashed: supporting concept), `.pitfall` (red), `.project` (violet), `.interview` (dark outline), `.note`, `.stop`, `.skim` (blue left bar) | each starts with `<span class="box-label">` |
| Pause and recall | `details.pause > summary > .pause-label` | answer inside `<div>` |
| Trace of a run | `.trace > .trace-title` + rows `.tr.tr-user / .tr-think / .tr-act / .tr-obs / .tr-final`, each `<span class="tr-role">` + `<span class="tr-body">` | shows a run step by step |
| Code | `pre` with spans `.c` comment `.k` keyword `.s` string `.n` number `.hl` highlight; `.code-label` above; `pre.wrap` for prose-like prompts | ≤ 25 lines; comments short enough not to overflow on phones |
| Tables | `.table-wrap > table` (+ `.compact`, `.wide` for 5+ columns) | |
| Mini-map | `ol.lifemap > li` with `.on`, `.part` (dashed), `.dim`; `.map-legend` | 12 cells; 3 columns under 560 px |
| Where strip | `ol.where > li.past / li.here` | 5 parts |
| Widget frame | `.widget > .widget-head (.box-label + h4)`, controls, `.widget-out` | see §9 |
| Toggle buttons | `.choice-row > .btn[aria-pressed]` | |
| Bar rows | `.bar-row > .bar-name + .bar-track > .bar-fill (.alt) + .bar-val`; wrap in `.bars-wide` when names are longer than about 10 characters | |
| Judge-it-yourself exercise | `.aa-list > .aa-item[data-ans][data-why]` with `.choice-row [data-pick]` and `.aa-fb` | the reader decides, then sees why; with three or more choices, the feedback names the reader's own choice, so that switching between two wrong answers visibly changes something |
| Sliders | `.ctl > label + input[type=range] + output` | |
| Stat tiles | `.widget-stats > .stat > b.big-num + span` | |
| Stepper | `.stepper[data-stepper][data-step-label] > .stepper-bar (prev, [data-step-count], next) + .step-frame…`; optional `[data-step-map]` lifemap; frames take `data-stage="4,5"` | `.step-code`, `.step-grid > .sg-what / .sg-wrong / .sg-check (each with .sg-label)` |
| Quiz | `.mcq-set[data-quiz] > .mcq[data-q] > .mcq-q (.tag) + .mcq-opts (.mcq-opt[data-correct]) + .mcq-why[hidden]`; `.mcq-score` | tags `.recall .apply .design .interview` |
| Open questions | `.quiz > details > summary (.tag) + div` | |
| Sources | `ul.sources > li > strong + .why` | |
| Recall card, done toggle, pager | `section.recall-card`, `.done`, `nav.pager > a.prev / a.next / span.soon` | |
| Charts | `.chart-wrap` + `.chart-tip`; `details.table-view` | see §8 |

### 6.5 guide.js behaviours (all storage access wrapped in try/catch; the page must work with storage blocked)
- **Theme:** reads `t2v-theme` before first paint; the button toggles and saves.
- **Contents:** builds the rail and mobile lists from `main.chapter h2[id]` (label = `data-short` or the heading text).
- **Scroll-spy:** on every scroll and resize, the last `h2` above a line at (top bar + 25% of the viewport) is the current section; its links get `.is-current` and `aria-current="location"`; at the bottom of the page the last section is current; the rail scrolls itself to keep the entry visible. It runs directly in the scroll handler (cheap: ~20 rect reads), not via `requestAnimationFrame`, which doesn't fire in headless Chrome and so can't be tested.
- **Is this chapter for you?:** ticks saved per chapter in `t2v-know`; the output paragraph is rewritten with links to the unticked sections, the quiz and the recall card; ticked sections get `.is-known` (✓) in the contents.
- **Quizzes:** clicking an option locks the question, marks the right answer, shows "Correct."/"Not quite." plus the explanation, saves `{answers, total}` per chapter in `t2v-quiz`; Reset clears.
- **Steppers:** one frame visible at a time; prev/next disabled at the ends; counter "⟨label⟩ i of n"; map cells light for the frame's `data-stage` and jump to the first matching frame when clicked. Without JS, all frames show stacked.
- **Highlights** (second half of the file): select text in `main.chapter`, click the small pen that appears in the margin (never open the full bar on selection: many people select text as they read), pick one of three meanings, optionally add a note. Saved in `t2v-marks` as text plus context, never as a position, and searched for on every load; vanished text is kept and flagged. `highlights.html` lists, filters, exports and imports. Parts whose content changes (widgets, steppers, quizzes, diagrams) are excluded by the `SKIP` selector: add any new interactive component to it. Notes and imported files are inserted as text only and validated.
- **Done toggle and home page:** `t2v-done` list; home rows get `.is-done` and a quiz score; `#progress-count` shows the total.
- **Accounts and sync (optional, `docs/sync/PLAN.md`):** the browser stays the first home of the data; a separate script merges it with one cloud document per reader (later change wins, deletions remembered). Off until a config is filled in, and pages change their words only then. Any new store must be added to `sync-core.js`.

---

## 7. Figures (inline SVG)

A figure shows a mechanism, a comparison or a structure that prose can't hold at once. Every chapter has 4–7. Decide them before writing: the best figures are the ones the chapter's argument rests on (an architecture with the evaluation points marked; a before/after; a table-like grid of what survives each step; a taxonomy; a chart of the key trade-off).

### 7.1 Markup
```html
<figure class="fig">
  <div class="fig-frame">
    <svg class="dg wide" viewBox="0 0 720 270" role="img" aria-label="A complete description: what the boxes are, what the arrows mean, and the conclusion.">
      <defs><marker id="f171-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs>
      <rect class="n-accent" x="150" y="60" width="110" height="50" rx="6"/>
      <text class="t-sm t-b" x="205" y="82" text-anchor="middle">Triage</text>
      <line x1="250" y1="85" x2="296" y2="85" marker-end="url(#f171-ah)"/>
    </svg>
  </div>
  <figcaption><b>Figure 17.1</b>What to notice, in one or two sentences.</figcaption>
</figure>
```
- `viewBox` width 720 for wide figures (`svg.dg.wide`, min-width 640 px; `xwide` 760 px). Height as needed (200–320 typical).
- **Marker ids are unique per page**: `f⟨chapter⟩⟨figure⟩-ah`, e.g. `f171-ah`, `f171-aha` (accent).
- Shapes: `.n-accent .n-amber .n-red .n-violet .n-sunken .n-plain .n-group (dashed) .n-ghost .n-thick`. Lines: default fg; `.e-accent .e-amber .e-red .e-violet .e-muted .e-line (hairline) .e-dash .e-thick`. Arrowheads: `.ah .ah-accent .ah-amber .ah-red .ah-violet .ah-muted`.
- Text: `.t-xs .t-sm .t-lg .t-xl`, `.t-b` bold, `.t-mono`, `.t-caps` (small caps labels), `.t-display`, colours `.t-muted .t-accent .t-amber .t-red .t-violet`.
- The `aria-label` is the figure's full text alternative: it must state the content and the conclusion, not "a diagram".

### 7.2 Layout rules (each was a real bug once)
- **Put text classes on each `<text>` element**, not on a parent `<g>`; inherited classes don't apply reliably.
- Keep text at least ~10 px inside its box on every side; check that the longest label fits (about 5.8 px per character at `t-xs`, 6.8 at `t-sm`).
- **Arrow labels need room:** leave ≥ 46 px between boxes for a one-word label, ≥ 56 px for a longer one. Labels touching boxes were the most common fix.
- Column headers in grid-like figures: two short lines, not one long one; headers of neighbouring columns must not meet ("from triage", not "triage → specialist").
- Tree connectors stop at the last child; don't run a vertical line past it.
- Every element, including the last caption line inside the SVG, stays inside the viewBox.
- A chart's hover hit area starts right of the y-axis labels so labels aren't covered.
- Use Unicode subscripts (pₒ, pₑ) rather than `<tspan>` for subscripts.
- Use ①② markers and words, not colour alone, to point at things.
- Don't number every element; label selectively.

- **Generate data-driven figures from a small script** (intervals, curves, histograms) instead of typing coordinates, so the geometry is exactly the data. Put `%%FIG1%%`-style placeholders in the text and replace them.
- Gridlines and reference lines must not run through labels: stop the line, or move the label to a free side. On a chart with several gridlines, put a two-line note between two of them.
- Connector curves need about 55 px of horizontal room; with less they bunch into near-vertical lines.
- In decision charts, route long arrows round the outside so that no two arrows cross and no label sits on a line.
- On line and scatter charts, put a label on the side the line doesn't go to. The overlap checker compares text with text only, so look at the picture for labels that a line runs through.

### 7.3 Then look at it
`svglint` (§12) catches overlaps and overflow; it does not catch "too close", crowding or bad composition. Screenshot every figure (light and dark, and at least the busiest one at phone width) and actually look. When a screenshot isn't possible (headless Chrome stalls), say which figures were checked only by the linter.

---

## 8. Data charts

Use a chart only when there are numbers whose shape matters (a U-curve, a frontier, compounding). If the Claude `dataviz` skill is available, load it before drawing a chart; its rules are summarised here.

- **Series colours** are validated tokens: `--s1` blue (solid), `--s2` amber (dashed `7 4`), `--s3` teal (dotted `2 4`). Identity never depends on colour alone: dash patterns, direct labels, a legend for ≥ 2 series. For more than 3 series, validate new colours with the skill's `validate_palette.js` (light and dark) first.
- Classes: `.grid` and `.axis` (recessive), `ln ln-s1…3` (2 px lines), `dot-s1…3` (with a 2 px surface ring), `.hit` (transparent hover target), `.xhair` (dashed crosshair).
- **One y-axis**, never two. Labels in text colours, not series colours. Selective direct labels, never a number on every point.
- **Hover layer by default:** a `.chart-wrap` around the frame and a `.chart-tip` div; line charts snap a crosshair and tooltip to the nearest x; scatter and bar charts use a hit target per mark (bigger than the mark), with `pointerenter/pointermove/pointerdown/pointerleave` so touch works.
- **A table view** under every chart: `<details class="table-view"><summary>Show as a table</summary>…</details>`.
- **Illustrative numbers are labelled as such** in the caption and table ("illustrative numbers, chosen to show the pattern X reported, not their measurements").

---

## 9. Interactives: widgets and steppers

Each chapter has 1–2 widgets and usually one stepper. An interactive earns its place when changing one input and seeing the result teaches something a paragraph can't: a threshold moving precision and recall, a grader's false passes changing with its rules, a counterfactual replay fixing one agent at a time, pass^k collapsing as k grows.

### 9.1 Widgets
```html
<div class="widget" id="cfr">
  <div class="widget-head"><span class="box-label">Try it</span><h4>Counterfactual replay</h4></div>
  <p class="small muted">The setup in one or two sentences.</p>
  <div class="choice-row" role="group" aria-label="…">
    <button type="button" class="btn" data-fix="t" aria-pressed="false">Correct triage</button> …
  </div>
  <div class="table-wrap"><table class="compact" id="bl-table"><thead>…</thead><tbody></tbody></table></div>
  <p class="widget-out" id="bl-out">The text the default state produces, so the page makes sense without JS.</p>
</div>
```
Rules:
- One inline `<script>` at the end of the page; one IIFE per widget beginning `var box = document.getElementById("…"); if (!box) return;`.
- **The static HTML shows the default state**, identical to what `render()` produces on load.
- Radio-style choices: one `aria-pressed="true"` at a time. Independent toggles: each flips its own `aria-pressed`.
- **Every button press and every slider extreme must change the visible output** (jscheck tests this). Put the selected mode's name in the output sentence so even two modes with the same numbers read differently.
- The output sentence explains *why*, not just *what*: "Correcting the first deviation alone repairs the outcome, so triage is the root cause."
- Widget tables must fit a phone: short cell text, short names (chips), notes under the value rather than in an extra column.
- Widget ids must not clash with section ids (a widget `id="blame"` under `<h2 id="blame">` was a duplicate-id bug).
- Deterministic: use fixed labelled examples or expected values, not random draws, unless randomness is the point (then seed or show many runs).

### 9.2 Steppers
For a sequence: walking one run through the stages, labelling failures one by one, iterating a rubric, a flashcard drill.
```html
<div class="stepper" data-stepper data-step-label="Step">
  <div class="stepper-bar">
    <button type="button" class="btn" data-step-prev>← Back</button>
    <span class="stepper-count" data-step-count>8 steps</span>
    <button type="button" class="btn primary" data-step-next>Next →</button>
  </div>
  <div class="step-frame" data-stage="4,5">
    <h4>Step 1 · name</h4>
    <p class="step-code">the trace excerpt</p>
    <div class="step-grid">
      <div class="sg-what"><span class="sg-label">What happened</span>…</div>
      <div class="sg-check"><span class="sg-label">Caught by</span>…</div>   <!-- or sg-wrong for an error -->
    </div>
  </div> …
</div>
```
- 6–10 frames; the last frame is usually a tally or summary table.
- `data-step-label` sets the counter word (Step, Case, Card). Pick a word that fits *every* frame, including the summary frame ("Step 8 of 8", not "Run 8 of 7").
- Optional map: a `.lifemap[data-step-map]` inside the stepper; frames declare `data-stage`.

---

## 10. Quizzes, recall and the learning loop

The learning design: **triage → predict → read with pauses → play → quiz → explain back → review later.**

- **Predict first:** 2–3 questions before reading; every one is answered later in the chapter (often by a widget).
- **Pause and recall:** ≥ 3, spread evenly; each asks the reader to produce something (a definition, an example, a calculation), with the answer hidden.
- **Quiz, 10 questions**, each with exactly one correct option and an explanation that also says why the most tempting distractor is wrong. Mix of tags: recall, apply (most), design, interview.
  - **Spread the correct answers evenly** over positions A–D; decide the sequence before writing (for example B, D, A, C, A, D, B, C, D, A). An early draft had every answer in B or C.
  - **Keep distractors about as long and as specific as the answer.** An early draft's correct answers were visibly longer.
  - Distractors are plausible mistakes a learner actually makes, not jokes.
  - **From chapter 02 on, the last 2 questions review earlier chapters** (usually the previous two), tagged "From ch NN". This is the spaced-review mechanism.
- **Open questions, 5:** recall, apply, apply, design, interview, each with a worked model answer.
- **Recall card:** 6 lines; each line dense enough to talk about for a minute.
- **Is this chapter for you?:** the triage step. Topics are phrased as things the reader could explain, mapped one-to-one to sections.
- **Home page "How to study"** explains the loop, and suggests retaking old quizzes after 1 day, 1 week and 1 month.

---

## 11. Content quality: accuracy, sources, language

### 11.1 Accuracy
- **Never invent facts, numbers, papers or quotes.** Every named result needs a real source in the chapter's Sources list (authors, title, venue, year).
- **Check key sources online before writing** when web access is available: the abstract page and the HTML version of a paper are quick to read. Note in PROGRESS.md which facts were checked and which came from memory.
- **Compute every worked number with a script** before writing it into prose, and reuse the same numbers in figures, widgets, quiz and stepper.
- **Numbers recalled from memory are hedged in the text** ("about 80%", "reported", "roughly half") and **listed to the user at the end of the session** as not re-verified. If web access is available, check them.
- **Illustrative numbers are labelled** "illustrative" in the caption or table header. Worked examples use the running example's canonical values and are **recomputed by hand before release** (a "97% approval means it catches at most a third" slip was caught this way: it is at most 30%).
- **No prices for specific models or products** (they change). Illustrative costs in cents are fine, labelled.
- Don't make claims about specific products' current features; describe concepts and map tools to concepts ("concept mapping, not endorsements").
- **Terms keep the meaning they were given.** Once a chapter defines a term (for example "near miss" = a forbidden action that was attempted but blocked), later chapters may not use it loosely.
- **Cross-references are verified**, not remembered: before release, grep the referenced chapter's headings to confirm "Chapter 13 covers stopping" is true.

### 11.2 Sources
6–9 per chapter: the original paper for each named method or benchmark, one or two practitioner write-ups, one dissenting or limiting view where one exists (for example a "don't build multi-agents" essay next to a multi-agent system write-up). Each has a `.why` line telling the reader what they will get from it.

### 11.3 Language
- Simple yet technical: short sentences, one idea per paragraph, real terms defined at first use in **bold**.
- Concrete before abstract: show the OrderDesk case, then name the general idea.
- Second person ("you"), present tense, active voice.
- Prefer a worked number to an adjective ("85% agreement is κ 0.32" beats "agreement can be misleading").
- Be honest about limits and open problems; don't oversell methods.
- Spelling: keep one convention per page (this guide uses the British-leaning forms of Chapter 01: normalised, labelled, summarise).
- Lists for parallel items; tables for comparisons; boxes for asides; never a wall of bullets where an explanation is needed.
- Use they/them for unnamed people.

### 11.4 Teaching supporting concepts
Anything the reader may not know (softmax, precision/recall, kappa, embeddings, the binomial distribution, JSON Schema, regex…) gets a `.box.primer` "Supporting concept · X" at first use: definition, a tiny worked example, why it matters here. Later chapters point back ("Chapter 05's precision and recall").

---

## 12. Checking tools and QA

All tools are in `tools/`; copy them. Run from the guide's root. `C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"` on macOS.

| Tool | Run | Checks |
|---|---|---|
| `check.py` | `python3 -I tools/check.py .` (always the directory, not a file) | tag balance, duplicate ids, local links and `#anchors`, `url(#id)` marker refs, classes missing from `style.css`, required template parts per chapter (regex list in `CHAPTER_REQUIRED`), `svg` without `role="img"` + `aria-label`, each quiz question with exactly one `data-correct` and an explanation, "Is this chapter for you?" topics pointing at real `h2` ids (5–8 of them); prints size, words, figures |
| `chain.py` | `python3 -I tools/chain.py .` | the prev/next chain from the home page through every chapter, done-toggle numbers, reading time on the page vs the home row, the newest chapter's "coming soon" |
| `svglint.html` | `"$C" --headless=new --allow-file-access-from-files --virtual-time-budget=4000 --dump-dom "file://$PWD/tools/svglint.html?page=$PWD/chapters/NN-x.html"` → read `<pre id="out">` | per figure: text overlapping text, text spilling out of the smallest rect containing its centre, text outside the viewBox |
| `phone.html` | same with `tools/phone.html?page=…` | page `scrollWidth` at 375 px must be 375; lists elements overflowing outside a scroll container |
| `jscheck.html` | same with `tools/jscheck.html?page=…` and `--virtual-time-budget=8000` | answers every quiz question (explanation shown, options locked, score, storage, reset), walks every stepper (one frame, ends disabled, map, counter text), moves every slider to both ends and presses every unpressed widget button expecting the text to change, ticks the "for you" box (partial/all/none paths, contents ✓, storage), probes the scroll-spy on two headings, the done toggle |
| `hlcheck.html` | same with `tools/hlcheck.html?page=…` and `--virtual-time-budget=90000` | makes, joins, recolours, notes, removes and restores highlights; edited chapters; the My highlights page; export and import; puts the reader's own highlights back at the end |
| `shot.html` | `"$C" --headless=new --hide-scrollbars --allow-file-access-from-files --window-size=1280,1300 --virtual-time-budget=3000 --screenshot=/tmp/x.png "file://$PWD/tools/shot.html?page=$P&sel=figure.fig&n=0&theme=light"` (or `&at=<id>`, `&theme=dark`, `&w=390` for phone, `&h=700`) | frames one region for a screenshot, then read the PNG and look |

Headless Chrome quirks learned the hard way: don't use `#fragment` URLs or very tall windows (blank or hang); there is no `timeout` command on macOS; take screenshots one Chrome call per command (long loops sometimes stall and must be stopped); `requestAnimationFrame` doesn't fire, so testable page code shouldn't depend on it; `sel=…&n=` is zero-based.

To review every stepper frame in one screenshot, make a temporary copy of the page with `data-stepper` removed (all frames then show stacked) and shoot that.

**Definition of done for a chapter:** check.py and chain.py clean; svglint clean; phone 375 = 375; jscheck "all interactive checks passed"; every figure and widget looked at in light and dark and the busiest at phone width; worked numbers recomputed; uncertain facts hedged and reported. Status key in PROGRESS.md: `todo` · `partial` (cut off) · `draft` (complete, passes checks) · `done` (also visually reviewed and fact-checked).

---

## 13. Session workflow and release steps

Each chapter session:
1. **Read `PROGRESS.md`** (and any memory note). Find the first `todo` chapter. Re-read its scope paragraph, the previous chapter's ending, and the latest chapter as the markup template.
2. **Plan**: 8–10 sections mapped to the scope items; 5 figures; 1–2 widgets and a stepper; the predict questions; the quiz answer sequence; which earlier chapters the 2 review questions come from; sources.
3. **Write the file in 5–7 appended pieces**: the first with the file-creation tool, later ones appended (`cat >> file <<'EOF' … EOF`). A single giant write risks hitting the output limit and leaving a chapter cut off.
4. **Verify cross-references** and canonical example values.
5. **Release**: replace the previous chapter's pager `<span class="soon">…</span>` with `<a class="next" href="NN-x.html"><small>Next · Chapter NN</small>Title</a>`; turn the home row into a link with the real reading time; the new chapter gets the "coming soon" span for the next one.
6. **Check and look** (§12). Fix, re-run.
7. **Record**: PROGRESS.md (status `done`, a log line listing what the chapter covers and every fix made during review), `docs/PLAN.md` (status line, session list), `docs/DISCUSSION_LOG.md` (dated entry: request, what was built, next step and its prompt), the memory note ("chapters 01–NN are done").
8. **Report** to the user, briefly: what the chapter covers; checks passed; anything not visually reviewed; facts stated from memory and not re-verified; that nothing was committed; the next chapter and the prompt to start it.

When the context grows long, the user may say "summarise and compact the context window, then build the next chapter". Everything needed to resume must already be in PROGRESS.md and the docs, never only in the conversation.

---

## 14. Working with the user: standing rules and feedback received

### 14.1 Standing rules
- **Save everything discussed in `docs/`**: the plan, a dated discussion log, and this playbook. Update them every session.
- **Don't mention hosting or publishing the site** (for example on GitHub); the user handles it.
- **Don't commit or push unless asked.**
- **Leave the user's own folders alone** (`notes/`).
- **One chapter per session, in order, never in parallel.** The prompt is "build the next chapter".
- Report honestly: say what was not checked, what was stated from memory, and what failed.
- If the user reorganises the repository, follow the new layout and fix paths in the docs.

### 14.2 Requests and improvements, in the order they came
1. *Initial brief:* a complete, visual, interesting resource covering the whole subject; enough for interviews, project work and research; simple but technical; progressive from newbie to expert; quizzes and recall at regular intervals; a web page like the earlier guide; built across sessions because of usage limits; plan first and confirm before building.
2. *Intake answers:* reuse the earlier look; Claude decides pace but it must be progressive; mostly concepts with a little code (shape of functions), focused on design, orchestration and evaluation; teach every supporting concept, assume nothing; Claude decides the scope; "nothing else should be required after this".
3. *Hosting is out of scope*: "I will do this part, don't worry about it or mention it."
4. *"Save everything we discuss in docs folder."*
5. *The user moved the guide to the repository root* and put it under git: work in the user's layout.
6. *The user added a `notes/` folder* for their own study notes: never touch it.
7. *Long sessions:* compact the context and continue from the docs.
8. *2026-12-20, three additions:*
   - **"Is this chapter for you?"** at the start of every page: the chapter's topics as a glimpse, so a reader can tell whether they know it all (skip, or just quiz), know half (read some sections) or know nothing (read it all).
   - **Scroll-spy** in the "In this chapter" rail: highlight the section being read. "It should be a standard design" in every chapter.
   - **This playbook**: everything needed to build a resource like this again on another topic from just a topic description, including every improvement made along the way.

9. **Production readiness** (2026-12-30): see §4.1. *"Building the project part I will do that. You provide me with all info I can read and try to simulate real problems as well."* Done as the chapters go, without reminders.
10. **Highlights and notes:** three colours, a small pen in the margin in place of a bar that opens on selection, one page listing them all, export and import.
11. **Accounts and sync** (2026-12-31): see §18.
12. **"Add to it, don't replace it"** (2026-12-31): asked to *complete* a plan, the assistant rewrote it much shorter and deleted its drafts. The user noticed.

---

## 15. Lessons learned (mistakes made once, not to repeat)

Process:
- Parallel chapter-writing agents ran out of budget in the earlier guide and left four chapters cut off → one chapter at a time, written in appended pieces.
- `check.py` called with a file path instead of `.` gave misleading results → always pass the directory.
- rAF-based scroll handling passed in a browser but failed the headless test → keep page logic synchronous and testable.

Layout and phones:
- Code comments and stepper code overflowed on phones → short comments; `.step-code` and `pre.wrap` wrap.
- Mini-map stage names clipped on phones → 3 columns under 560 px.
- Widget tables and grade grids overflowed sideways → short chip names, notes under the value, `table.wide` only inside `.table-wrap`.
- Inline spans used as bars were invisible → bars need `display:inline-block` or block.

Figures:
- Text classes on `<g>` didn't apply → class on each `<text>`.
- Labels touching boxes or lines; arrow labels crowding boxes; column headers meeting → wider gaps (≥ 46–56 px), shorter two-line headers, nudge labels off lines.
- A caption line and a chart label outside the viewBox → keep everything inside; split long lines.
- A chart's hover rect covered its axis labels → start the hit area right of the labels.
- A tree connector ran past its last child; a path had a stub → trace every line's endpoints.

Interactives:
- Widget prose disagreed with what the JS printed; off-by-one strings → the static text equals `render()`'s default output, and the prose describes what the widget actually shows.
- A button that didn't change the output (two modes with equal numbers) → include the mode name in the output.
- Stepper counter "Run 8 of 7" on a summary frame → a counter word that fits every frame.
- A widget id equal to a section id → unique ids (check.py reports duplicates).

Quizzes and content:
- Correct answers clustered in B/C and were longer than distractors → plan positions; equalise lengths.
- Wrong chapter cross-references (a concept attributed to the wrong chapter) → grep before release.
- A term defined precisely in one chapter used loosely in another → keep defined meanings.
- An arithmetic slip in a model answer → recompute every number.
- Numbers quoted from memory → hedge and report them.
- The page reader stopped working in the middle of a chapter → download the public pages with curl and read the passages there. Never fall back on memory.
- A diagnosis exercise needs every clue checked against the cause: would this instrument really have noticed? In Chapter 24 a "fix" would not have caught the fault it was meant for.
- Benchmark facts age within months → give the date with every score, and look for the authors' own later corrections.


The user's documents and instructions:
- Asked to complete or update a document, **add to it**. Never replace it with a shorter version, or delete files, unless asked. A status note and short additions keep the history readable.
- Step-by-step help in someone else's web console, for a beginner: give **direct links** and the **exact words on the screen**, never "click the icon". Check the menu names against current documentation first, and say which ones are from memory.

Numbers and figures (from chapter 26):
- An exercise and its solution are often written at different times. After building, **compare every number that appears in both**, and check them against the chapter the example came from.
- The figure checker looks at text, not at boxes. A box can stick out of its container and still pass, so look at each picture.

Accounts, sync and testing:
- A test that can pass without doing anything is worse than none: one "it was sent" check matched a leftover from an earlier step.
- Test sign-in with a **real mouse click**. Time how long the sign-in window takes to open: browsers block it a few seconds after the click.
- A page opened from disk and the website keep **separate browser storage**. Plan how a reader moves highlights and progress across.
- Check every privacy claim against the provider's own page. The database had a chosen region, but the sign-in service processed data in one country only.

---

## 16. Bootstrapping a new guide: step by step

1. **New project folder.** Copy from this repository (Evalcraft): `assets/style.css`, `assets/guide.js`, `highlights.html`, `tools/` (all seven files), the latest finished chapter (as the markup template), `index.html` (as the home-page template) and this playbook.
2. **Rebrand:**
   - Name, tagline and brand mark: the top-bar link on every page, the `<title>` suffix (`· Evalcraft`), the favicon `assets/icon.svg`, the home hero.
   - Storage prefix `t2v-` → a new prefix in `guide.js` (`t2v-theme`, `t2v-done`, `t2v-quiz`, `t2v-know`, `t2v-marks`, plus `t2v-sync` in `sync-core.js`), in `tools/hlcheck.html` (`t2v-marks`) and in `tools/jscheck.html` (`t2v-quiz`, `t2v-done`, `t2v-know`), so two guides opened from disk don't share progress.
   - Accent colour (light and dark; and `--s1` if the chart blue should follow). Validate any new chart colours.
   - Comment headers in the CSS and JS.
3. **Session 0** (§2): the four intake questions, then `docs/PLAN.md` and `docs/DISCUSSION_LOG.md`; confirm.
4. **`PROGRESS.md`**, the contract: status key; curriculum table (number, file, title, part/level, status); the running example's canonical facts; one scope paragraph per chapter; the template contract (the chapter recipe of §4 with the class names of §5–§10); release steps (§13); check commands (§12); a dated log.
5. **Home page:** hero and progress stat, the organising map as Figure 0.1, the level ladder, how to study, three reading paths, the full chapter list with unwritten chapters greyed.
6. **Chapter 01** as the template: the from-zero primer, with every part of the recipe, all checks clean, screenshots reviewed. Adjust `CHAPTER_REQUIRED` in `check.py` if the new guide renames a box (for example "In your project" instead of "In your evaluation framework").
7. **A memory note** (if the assistant has persistent memory): project name, location, "chapters 01–NN are done", read PROGRESS.md first, standing rules.
8. Then one chapter per session with "build the next chapter"; glossary and cheat sheet at the end.

Adapting to the topic:
- The organising map, running example, level names and part names change; the recipe, design system, tools and rules don't.
- For a less technical topic, swap code sketches for worked cases, and "In your project" for "In practice".
- For a topic with a lot of numbers, plan more charts and calculators; for a topic with processes, more steppers.

---

## 17. A CLAUDE.md block to paste into the new project

```markdown
# Study guide project

This project is a visual, interactive study guide on <TOPIC>, from newbie (L1) to expert (L5),
built as a static website (HTML/CSS/JS, no build step), one chapter per session.

- The full method is in docs/STUDY_GUIDE_PLAYBOOK.md: follow it.
- The contract is PROGRESS.md (curriculum, chapter scopes, template rules, checks, log).
  Read it first whenever asked to "build the next chapter".
- First session: run the intake (playbook §2), write docs/PLAN.md and docs/DISCUSSION_LOG.md,
  get the plan confirmed, then build the design system, home page, Chapter 01 and PROGRESS.md.
- Every chapter follows the recipe (playbook §4), including "Is this chapter for you?" and the
  scroll-spy contents rail, and passes check.py, chain.py, svglint, phone and jscheck, with every
  figure looked at in light and dark before it is marked done.
- Save everything discussed in docs/. Don't commit unless asked. Don't mention hosting.
  Leave the user's own folders (notes/) untouched. Build chapters one at a time, never in parallel,
  writing each file in several appended pieces.
- Check every "Chapter NN" reference against the curriculum table before release; no tool catches a
  wrong number (two were swapped in the Chapter 19 draft).
- When a paper's text and its tables disagree, quote the tables and say so in the source note.
- Language: simple but technical; concepts first, code only as short sketches; teach every
  supporting concept in place; never invent facts; hedge and report numbers quoted from memory;
  label illustrative numbers.
- Asked to complete or update a document, add to it. Don't replace or delete what exists unless asked.
- Practical chapters follow playbook §4.1 (decisions, failures, numbers, a simulated problem, interview
  answers, real post-mortems).
```

---

## 18. Accounts and sync (optional)

Only if the reader asks to keep highlights and progress across devices. Full design and checks: `docs/sync/PLAN.md`.

1. **Talk about the work first, then write a plan,** then build when asked.
2. **Browser first.** The stores stay in the browser; a separate script merges them with one cloud document per reader. Per item the later change wins, and deletions are remembered.
3. **An off switch.** With an empty config there is no button, no new wording and nothing loaded from the provider. Pages reword "saved in this browser" by script, so chapters need no edits.
4. **Test against local emulators** with two browsers as two devices: offline, a second person on the same browser, the security rules, account deletion.
5. **The owner's part** (create the project, turn on sign-in, authorize the domains, create the database, publish the rules) can't be done for them. Guide it as in §15, then check from outside: domains, provider, strangers refused, the sign-in page reached.
6. **A privacy page** published together with the config, with a contact address from the owner.
7. Ask the owner to confirm on real devices and other browsers, and record what hasn't been reported.

Extra files: `assets/sync-config.js`, `sync-core.js`, `sync.js`, `account.js`, `firebase/`, `privacy.html`, `tools/synccore.test.mjs`, `tools/synccheck.mjs`.
