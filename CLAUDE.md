# Plappa

AI-powered language tutoring app. Users chat with an AI tutor that corrects mistakes and coaches language learning in real time.

## Architecture

**Stack**: SvelteKit + Svelte, TailwindCSS, shadcn-svelte, Better Auth, Drizzle ORM (PostgreSQL), Vercel AI SDK + OpenRouter, Svelte AI Elements

Use pnpm for executing script and checks.

## Code conventions

### Authentication

Use `requireAuth` to secure endpoint and server actions.

### State & Reactivity

Svelte 5 runes (`$state`, `$derived`, `$effect`) are used throughout.
Use `SvelteMap` and `SvelteSet` over vanilla JS `Map` and `Set`.

- Explicit `interface Props` + `$props()` destructure. Callbacks as props with `on` prefix (`oncancel`, `ondone`). No `createEventDispatcher`.
- In a page or component there must be a strict hierarchy from top to bottom:
  1. defining interfaces and types
  2. props
  3. `$state` runes
  4. `$derived` runes
  5. `$effect` runes
  6. functions

### State Management

- Domain stores — one class-based singleton per domain in `src/lib/stores/`, using `$state` and `$derived`, e.g. `chatStore` (chat list and active chat)
- Use stores over prop drilling when props pass through more than one intermediate component
- Local `$state` when state is used only within one component

### Types & Schemas

App-wide types and Zod schemas live in `src/lib/types.ts`. Define schemas with Zod and derive TypeScript types from them with `z.infer`. Keep type definitions out of feature files — if a type is used in more than one place, or could be, it belongs in `types.ts`.

### UI Components

- shadcn-svelte components live in `src/lib/components/ui/`
- ai-elements components live in `src/lib/components/ai-elements`
- `cn()` utility (clsx + tailwind-merge) is in `src/lib/utils.ts`
- Import from `src/lib` with the `$lib` alias
- App related components live in `src/lib/components/` and a dedicated directory if a group is applicable. Use kebab-case.

## Git

Use conventional commit messages like 'feat:', 'fix:', 'chore:', ...

## Feedback Loop

Use `package.json` scripts over `pnpx` and `npx` commands.
Validate your changes with `pnpm run check`.

## Svelte MCP

The Svelte MCP server has current Svelte 5 and SvelteKit documentation. When you're unsure of an API, find the section with `list-sections` and fetch the relevant ones with `get-documentation`. Run `svelte-autofixer` on Svelte code you write or change and fix the issues it reports. Offer a playground link only for code that isn't saved in the project.
