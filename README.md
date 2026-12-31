# Evalcraft

**A craft to evaluate AI agents.** A free, visual guide that takes you from "what is an agent?" to designing your own evaluation framework.

### [Read it online →](https://anuragupperwal.github.io/agent_evaluation_guide/)

[![A page from Evalcraft, with highlighted sentences and an interactive chart about the cost of failures](assets/readme-screenshot.png)](https://anuragupperwal.github.io/agent_evaluation_guide/)

## Why this exists

Many people can now build an AI agent. Far fewer can say whether it works, whether it's safe, or whether yesterday's change made it worse. What's known about that is spread over research papers, vendor documentation and blog posts, and much of it assumes you're already an expert.

Evalcraft puts it into one path, in plain language. You need basic programming and nothing else: every supporting idea, from tokens to confidence intervals, is explained where it's first needed.

## What you'll learn

| Part | Level | Chapters | Topics |
|---|---|---|---|
| 1. Foundations | Newbie | 01–05 | Agents from zero, why evaluating them is hard, vocabulary, the lifecycle map, basic metrics |
| 2. Graders | Apprentice | 06–08 | Code-based graders, LLM-as-a-judge, human evaluation |
| 3. The lifecycle | Practitioner | 09–17 | Understanding, planning, tool use, retrieval and memory, trajectories, final answers, side effects, multi-turn, multi-agent |
| 4. Rigour | Advanced | 18–23 | Statistics, datasets, environments, safety, cost and latency, benchmarks |
| 5. Production | Expert | 24–29 | Online evaluation, CI, framework design, research, production incidents, interview questions |

**Status:** chapters 01–25 are published. Chapters 26–29, a glossary and a cheat sheet are on the way.

## What's inside

- **More than 120 diagrams and charts**, and more than 50 interactive exercises and walkthroughs
- **Over 200 quiz questions** with explanations, plus recall prompts and open questions
- **One running example**, a customer-support agent, followed through the whole guide
- **"Is this chapter for you?"** at the start of each chapter, so you can skip what you know
- **Highlights and notes** in three colours, collected on one page, with export and import
- **Light and dark themes**, and pages that work on a phone

No account or installation is needed: your highlights, notes and progress stay in your browser. If you want them on your other devices too, you can sign in with Google. See [what is stored](https://anuragupperwal.github.io/agent_evaluation_guide/privacy.html).

## Where to start

- **New to agents:** begin with [Chapter 01](https://anuragupperwal.github.io/agent_evaluation_guide/chapters/01-agents-from-zero.html).
- **Building an evaluation framework or preparing for interviews:** follow one of the [three paths](https://anuragupperwal.github.io/agent_evaluation_guide/#paths).
- **Looking for one topic:** go to [all chapters](https://anuragupperwal.github.io/agent_evaluation_guide/#chapters).

## Run it on your computer

It's plain HTML, CSS and JavaScript, with no build step.

```bash
git clone https://github.com/anuragupperwal/agent_evaluation_guide.git
```

Then open `index.html` in a browser.

## Contributing

Found a mistake, an outdated fact or an unclear explanation? Please [open an issue](https://github.com/anuragupperwal/agent_evaluation_guide/issues). For a pull request, run these checks first:

```bash
python3 -I tools/check.py .
python3 -I tools/chain.py .
```

## How it's made

Evalcraft is written and built with the help of Claude Code. Each chapter lists its sources. The example numbers for the support agent are illustrative.

## Licence

- **Code** (scripts, styles and tools): [MIT](LICENSE)
- **Text and diagrams**: [Creative Commons Attribution 4.0](LICENSE-CONTENT). You may share and adapt them, also commercially, if you give credit.

Material quoted from other sources belongs to its authors.
