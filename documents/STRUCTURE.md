# @cutticat/ms Structure

> File and directory organization of the CuttiCat ms library

## Contents

- [Overview](#overview)
- [Root directory](#root-directory)
- [Configuration](#configuration)

## Overview

`@cutticat/ms` parses duration strings into milliseconds and formats numbers back into
`short`, `long`, ISO 8601, colon, and numeric strings. Built as an ESM module via tsdown.
Source in `lib/`, tests in `tests/` (mirroring `lib/`), artifacts in `dist/`.

## Root directory

- `ms/`
  - `lib/` — Library source code
    - `formatting/`
      - `formatters/` — one module per output format (`short`, `long`, `iso`,
        `colon`, `number`) plus `index.ts`
      - `registry.ts` — default formatter map
      - `types.ts` — formatter and registry types
      - `index.ts` — re-exports formatters
  - `tests/` — Tests mirroring `lib/` (same folders, `*.test.ts` suffix)
    - `default.test.ts` — default `ms` export
    - `factory.test.ts` — `createMs`
    - `formatting/`
      - `formatters/`
        - `short.test.ts`
        - `long.test.ts`
        - `iso.test.ts`
        - `colon.test.ts`
        - `number.test.ts`
        - `index.test.ts` — checks that all formats agree on the same inputs
    - `parsing/`
      - `lexis/`
        - `tokenization.test.ts`
      - `syntax/`
        - `analysis.test.ts`
  - `documents/` — Documentation (SCRIPTS.md, STYLE_GUIDE.md, STRUCTURE.md)
  - `dist/` — Build artifacts (generated)
  - `package.json`
  - `tsconfig.json` — TypeScript configuration
  - `tsconfig.build.json` — Build configuration
  - `tsdown.config.ts` — tsdown configuration
  - `biome.json` — Biome linter and formatter
  - `.markdownlint.json`
  - `gitflic-ci.yaml`
  - `.editorconfig`
  - `.husky/` — git hooks (`pre-commit`, `pre-push`), installed by `pnpm install`
  - `.vscode/`
    - `settings.json` — shared editor settings
    - `extensions.json` — recommended VS Code extensions
  - `.gitignore`
  - `.gitattributes`
  - `LICENSE.txt`
  - `README.md`

## Configuration

- **package.json** `imports` — subpath import `#/*` → `./lib/*`; tests import the code under
  test through it
- **tsconfig.json** — TypeScript 7 for `lib/` and `tests/`; `.ts` import extensions and erasable
  syntax only, so Node.js runs the sources as is; `lib` matches the `engines.node` floor
- **tsconfig.build.json** — extends tsconfig, `lib/` only for builds, with `isolatedDeclarations`
- **tsdown.config.ts** — builds from `lib/index.ts` to `dist/`, ESM + d.ts
- **biome.json** — lint, format and import order (Markdown formatter off); the rules it
  enforces are listed in [STYLE_GUIDE.md](STYLE_GUIDE.md#checked-by-tools)
- **pnpm-workspace.yaml** — pnpm dependency permissions; tsdown agent skills are denied;
  `@cutticat/*` skips the one-day `minimumReleaseAge` delay, since our own CI publishes it
- **.markdownlint.json** — Markdown line length **100** (MD013); see
  [STYLE_GUIDE.md](STYLE_GUIDE.md#markdown)
- **.vscode/settings.json** — shared VS Code settings
- **.vscode/extensions.json** — Biome, markdownlint and TypeScript 7 recommendations
