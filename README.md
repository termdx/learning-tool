# Learning tool

Short lessons with visuals you can move. This is step 1 of the MVP: one hand-written lesson and five reusable visuals. There is no model, database or login yet.

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

pnpm downloads Node 24 for this project; your system Node is not changed.

- `/lessons/gradient-descent`: the lesson
- `/gallery`: every visual on one page

## Check it

```bash
pnpm test                      # maths and content rules
pnpm typecheck && pnpm lint
pnpm build && pnpm test:e2e    # browser tests, using your installed Chrome
```

## How it fits together

- `content/reviewed/`: lessons as JSON data
- `src/lib/schemas/`: the shape a lesson or visual must have
- `src/lib/content/validate.ts`: checks a schema can't make, such as whether a goal can be reached
- `src/lib/math/`: formula parsing, gradient descent and line fitting
- `src/components/visuals/`: the five visuals

Formulas are parsed against a short list of allowed operations and are never run as code. A lesson that fails any check stops the build.
