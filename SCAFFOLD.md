# React + Vite + TypeScript scaffold

Interview notes for this project. Versions below are the ones installed in `e:\lab\UI`.

The short answer: one generator command creates the TypeScript app. You do not install React, TypeScript, and Vite one by one unless you are building the scaffold by hand.

## 1. One-shot scaffold (say this in an interview)

From an empty folder:

```powershell
npm create vite@latest . -- --template react-ts
npm install
npm run dev
```

That uses `create-vite` **9.4.0**. The template name is `react-ts`.

| Template flag | Language | Component files |
| --- | --- | --- |
| `--template react` | JavaScript | `.jsx` |
| `--template react-ts` | TypeScript | `.tsx` |

Non-interactive form (no prompts):

```powershell
npx create-vite@latest my-app --template react-ts --no-interactive
cd my-app
npm install
npm run dev
```

`create-vite` is not a dependency of the app. It runs once, writes the files, and is gone. `npm install` then installs everything listed in the generated `package.json`.

Other commands the generator prints:

```powershell
npm run build     # typecheck, then production bundle
npm run preview   # serve the production bundle locally
npm run lint      # oxlint
```

## 2. What this project actually did

This folder was created in two passes.

**Pass 1 — JavaScript scaffold**

```powershell
npx create-vite@latest . --template react --no-interactive
npm install
npm run dev
```

The folder already contained `.git` and `README.md`, so scaffolding directly into `.` was cancelled. The generator was pointed at a new directory, then the files were moved here. In an empty directory the command above is enough.

**Pass 2 — switch that scaffold to TypeScript**

The official `react-ts` template was used as the reference. These files were added or renamed:

- `src/main.jsx` → `src/main.tsx`
- `src/App.jsx` → `src/App.tsx`
- `vite.config.js` → `vite.config.ts`
- `index.html` script changed from `/src/main.jsx` to `/src/main.tsx`
- added `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`
- build script changed from `vite build` to `tsc -b && vite build`
- Oxlint config gained the `typescript` plugin

Packages that the JavaScript template did not already have:

```powershell
npm install -D typescript@~7.0.2 "@types/node@^26.6.6"
```

`@types/react` and `@types/react-dom` were already present on the JavaScript template. Verify with:

```powershell
npx tsc -b
npm run build
```

`tsc -b` typechecks. It does not emit JavaScript, because both tsconfigs set `"noEmit": true`. Vite emits the bundle.

## 3. Packages, and why each one is there

Installed versions (`npm ls --depth=0`):

| Package | Version here | Runtime or dev | What to say |
| --- | --- | --- | --- |
| `react` | 19.3.1 | dependency | UI library. Components, hooks, the reconciler’s view of the tree. |
| `react-dom` | 19.3.1 | dependency | Renders React into the browser DOM. `createRoot` lives here. |
| `vite` | 8.4.1 | devDependency | Dev server, HMR, and the production bundler. |
| `@vitejs/plugin-react` | 6.3.1 | devDependency | Teaches Vite how to compile React. Fast Refresh and the JSX/TSX transform. This version uses Oxc. |
| `typescript` | 7.0.2 | devDependency | The `tsc` compiler. Used to typecheck (`.ts` / `.tsx`). It is not shipped to the browser. |
| `@types/react` | 19.3.3 | devDependency | Type declarations for `react`. Hooks, `FormEvent`, component props. |
| `@types/react-dom` | 19.3.0 | devDependency | Type declarations for `react-dom` (`createRoot`, and so on). |
| `@types/node` | 26.6.11 | devDependency | Node types for `vite.config.ts` (`tsconfig.node.json` sets `"types": ["node"]`). |
| `oxlint` | 1.97.0 | devDependency | Linter. The TypeScript template enables the `typescript` plugin in `.oxlintrc.json`. |

`npm install` with no arguments installs all of the above from `package.json`. You only run `npm install <name>` when adding something the template did not include.

If you had to assemble the same scaffold without `create-vite`:

```powershell
npm install react react-dom
npm install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom @types/node oxlint
```

You would still have to write `index.html`, `vite.config.ts`, the three `tsconfig` files, `src/main.tsx`, and `src/App.tsx` yourself. That is what the generator saves you.

### dependency vs devDependency

- **dependencies** (`react`, `react-dom`) are imported by the app and end up in the browser bundle.
- **devDependencies** are tools: compiler, bundler, type packages, linter. They are used while developing and building. `@types/*` packages contain no runtime code.

## 4. Scripts in package.json

```json
"dev": "vite",
"build": "tsc -b && vite build",
"lint": "oxlint",
"preview": "vite preview"
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts Vite. Default URL is `http://localhost:5173/`. Serves source with hot module replacement. |
| `npm run build` | `tsc -b` typechecks the project references, then `vite build` writes `dist/`. If types fail, the bundle step does not run. |
| `npm run preview` | Serves the already built `dist/` folder. Run `build` first. |
| `npm run lint` | Runs Oxlint using `.oxlintrc.json`. |

`tsc -b` means “build mode”: follow the project references in `tsconfig.json` instead of typechecking one file list.

## 5. Files the TypeScript scaffold adds

```text
index.html              page shell; <script type="module" src="/src/main.tsx">
vite.config.ts          Vite config; registers the React plugin
tsconfig.json           solution file; only points at the two projects below
tsconfig.app.json       compiler options for src/ (the React app)
tsconfig.node.json      compiler options for vite.config.ts
src/main.tsx            createRoot(...).render(<App />)
src/App.tsx             root component
.oxlintrc.json          lint rules; plugins: react, typescript, oxc
```

`index.html` is the entry Vite looks at. React does not use a custom HTML template engine here. The module script boots `main.tsx`.

Entry, as generated:

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`document.getElementById('root')` is `HTMLElement | null`. The `!` tells TypeScript the element is there, matching the `<div id="root">` in `index.html`.

JSX and TSX are the same React syntax. `.tsx` is that syntax in a TypeScript file, so props, state, and events can be typed. `tsconfig.app.json` sets `"jsx": "react-jsx"`, which compiles JSX/TSX with the automatic runtime (`react/jsx-runtime`). You do not write `import React from 'react'` just to use JSX.

### Why three tsconfig files

`tsconfig.json` compiles nothing itself (`"files": []`). It references:

- `tsconfig.app.json` — browser code in `src`. `"lib": ["ES2023", "DOM"]`, `"types": ["vite/client"]`, `"jsx": "react-jsx"`, `"noEmit": true`.
- `tsconfig.node.json` — Node-side config, `vite.config.ts` only. `"types": ["node"]`.

`"noEmit": true` means TypeScript only checks types. Vite is the tool that produces JavaScript in `dist/`.

`"verbatimModuleSyntax": true` means a type-only import must be written as `import type` (or inline `type`), for example `import { useState, type FormEvent } from 'react'`.

## 6. Interview questions

**How do you create a React TypeScript app with Vite?**

`npm create vite@latest my-app -- --template react-ts`, then `npm install`, then `npm run dev`.

**What is the difference between the `react` and `react-ts` templates?**

`react` is JavaScript (`.jsx`). `react-ts` is TypeScript (`.tsx`) plus `typescript`, the tsconfig project references, `@types/node`, and a build script that runs `tsc -b` before `vite build`.

**Why both `react` and `react-dom`?**

`react` is the component model and is renderer-agnostic. `react-dom` is the browser renderer. `createRoot` is imported from `react-dom/client`.

**What does Vite do that `tsc` does not?**

`tsc` typechecks. Vite serves the app in development, rewrites modules for the browser, and bundles a production build. With `"noEmit": true`, `tsc` never writes the JS files.

**Why is the build `tsc -b && vite build` and not just `vite build`?**

Vite will transpile TypeScript even if types are wrong. `tsc -b` fails the build on type errors before the bundle step. `-b` follows the solution `tsconfig.json` references.

**What are `@types/react` and `@types/react-dom`?**

Community type declarations from DefinitelyTyped. They describe the JavaScript APIs to the TypeScript compiler. They are devDependencies and are not executed in the browser.

**What is `@vitejs/plugin-react`?**

The official Vite plugin that compiles React components and enables Fast Refresh during `npm run dev`.

**What is `create-vite` versus `vite`?**

`create-vite` is the project generator (`npm create vite`). `vite` is the dev server and bundler that stays in `devDependencies`.

**Where does the app start?**

`index.html` loads `/src/main.tsx`. That file calls `createRoot` on `#root` and renders `<App />`.
