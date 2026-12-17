<!-- omit in toc -->
# AGENTS.md

## Table of Contents

- [Table of Contents](#table-of-contents)
- [Project Overview](#project-overview)
- [Technical Context](#technical-context)
- [Project Structure](#project-structure)
- [Build And Test Commands](#build-and-test-commands)
- [Contribution Instructions](#contribution-instructions)
- [Code Guidelines](#code-guidelines)
    - [System Design](#system-design)
    - [Architecture](#architecture)
    - [Code Quality](#code-quality)
    - [CodeMirror Integration](#codemirror-integration)
    - [Testing](#testing)
    - [Dependencies](#dependencies)
    - [Configuration \& Documentation](#configuration--documentation)
    - [Markdown Formatting](#markdown-formatting)

## Project Overview

`@adguard/rules-editor` is a browser-based text editor library for AdGuard
filter rules. It provides:

1. A CodeMirror 6 editor with TextMate-based syntax highlighting for
   adblock filter rules (using WebAssembly Oniguruma via `vscode-oniguruma`).
2. A WASM-backed tokenizer that splits a rule into highlighted segments
   for custom rendering outside the editor.

## Technical Context

| Field                | Value                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Language/Version     | TypeScript 5.2, targeting ES6                                                                                            |
| Primary Dependencies | CodeMirror 6 (@codemirror/* — peer), @lezer/highlight (peer), vscode-oniguruma (WASM — peer), vscode-textmate, style-mod |
| Storage              | None (client-side library)                                                                                               |
| Testing              | Vitest                                                                                                                   |
| Target Platform      | Browser (bundled as ESM via Rspack)                                                                                      |
| Project Type         | Library / Package                                                                                                        |
| Performance Goals    | N/A                                                                                                                      |
| Constraints          | Requires WASM for full tokenization; must support browsers without native Oniguruma                                      |
| Scale/Scope          | Consumed by AdGuard products for user rule editing UIs                                                                   |

## Project Structure

```text
├── src/
│   ├── index.ts                  # Public API entry point (re-exports)
│   ├── init-editor.ts            # CodeMirror 6 editor initialization
│   ├── commands/
│   │   ├── breakpoints.ts        # Enabled-rule gutter state (CM6)
│   │   ├── hot-keys.ts           # CM6 keymap builder
│   │   ├── multi-cursor.ts       # Ace-style multi-cursor commands
│   │   └── search-match-count.ts # Match position/count in the search panel
│   ├── grammars/                 # TextMate grammar JSON files (adblock, JS)
│   ├── highlight/
│   │   ├── render-html.ts        # Token-list → colorized HTML + style mount
│   │   ├── token-tags.ts         # Token → standard @lezer/highlight Tag map
│   │   ├── scope-to-token.ts     # TextMate scope to Token mapping
│   │   └── textmate-language.ts  # StreamLanguage for CM6 (WASM TextMate)
│   ├── lib/
│   │   ├── constants.ts          # Scope name constants
│   │   ├── errors.ts             # WasmLoadError, GrammarNotFoundError
│   │   ├── registry.ts           # Lazy Oniguruma + vscode-textmate Registry
│   │   ├── types.ts              # Shared public types (TokenSegment, HotkeyMode)
│   │   └── utils.ts              # Token enum, normalizeTokens, isCommentLine, findCosmeticRuleMarker
│   └── tokenizers/
│       ├── tokenizer.ts          # WASM-based tokenizer (vscode-textmate)
│       ├── get-html-renderer.ts  # Compose tokenizer + renderer → HTML helpers
│       └── inspect-line.ts       # Line → TokenSegment[] utility
├── test/                         # Vitest test files
├── scripts/                      # Build-time scripts (grammar loader)
├── demo/                         # Browser demo (pnpm run demo)
│   ├── index.html                # Demo page template
│   ├── index.ts                  # Editor bootstrap with sample rules
│   ├── theme.ts                  # Theme switcher (System / Light / Dark)
│   ├── styles.css                # Demo page styles (light/dark tokens)
│   ├── rspack.config.ts          # Dev-server config (bundles CodeMirror)
│   └── tsconfig.json             # TypeScript config for the demo build
├── .github/
│   └── workflows/                # GitHub Actions CI/CD pipelines
├── .markdownlint.json            # markdownlint config for lint:md
├── .markdownlintignore           # markdownlint ignore file (lint:md runs --dot)
├── rspack.config.ts              # ESM bundle config
├── tsconfig.json                 # Main TypeScript config
├── vitest.config.ts              # Vitest config
├── package.json                  # Package manifest (no version — changelog-driven)
├── pnpm-workspace.yaml           # pnpm settings (release age, overrides, allowed builds)
├── eslint.config.mjs             # ESLint flat config (airbnb via FlatCompat)
├── Dockerfile                    # Multi-stage Docker build
├── CHANGELOG.md                  # Version history
└── DEPLOYMENT.md                 # Release pipeline documentation
```

## Build And Test Commands

| Command      | Purpose                                                          |
| ------------ | ---------------------------------------------------------------- |
| `pnpm build` | Build ESM bundle + type declarations to `dist/` via Rspack + tsc |
| `pnpm test`  | Run all Vitest tests                                             |
| `pnpm lint`  | Run all linters (ESLint + TypeScript + Markdown)                 |

See [DEVELOPMENT.md](DEVELOPMENT.md) for the full command list and for how
`package.json` derives its release version from `CHANGELOG.md` (it has no
`version` field).

Do not add a `packageManager` field to `package.json`. Corepack appends it
automatically when pnpm runs in a repo without one; the `engines.pnpm`
constraint is enough for version pinning. If Corepack added the field,
revert it before committing (`git checkout package.json`).

## Contribution Instructions

- You MUST verify it with linter, formatter, and type checker.

  Use the following commands:
    - `pnpm run build` to check for type errors (TypeScript via
      ts-loader)
    - `pnpm run lint` to run the linter

- You MUST update the unit tests for changed code.

- You MUST run tests with `pnpm test` to verify that your changes do
  not break existing functionality. Both `pnpm lint` and `pnpm test` are
  enforced by the Husky pre-commit hook.

- When the task changes code in `src/`, update `CHANGELOG.md` in the
  `Unreleased` section. Add entries to the appropriate subsection (`Added`,
  `Changed`, or `Fixed`); do not create duplicate subsections. Do NOT add
  changelog entries for documentation-only changes (e.g., `AGENTS.md`,
  `DEVELOPMENT.md`, `README.md`), CI changes, or test changes.

- Write each `CHANGELOG.md` entry for a user: one or two sentences about what
  changes for them, about as long as the neighboring entries, one bullet per
  user-visible effect. Do not narrate the old behavior or what did not change,
  and leave out internal mechanics and follow-up tickets. Do not mention Jira
  ticket numbers in `CHANGELOG.md` entries; ticket references belong in the
  commit message. When an example needs a domain, use `example.com` or
  `example.org`.

- Use ticket-prefixed commit messages — `AG-XXX <short description in present tense>`, so
  commits auto-link with the task tracker. Automated commits made by CI (e.g.
  the CHANGELOG finalization in release PRs, which has no ticket number) use
  a [Conventional Commits] prefix such as `docs:` instead. See
  [DEVELOPMENT.md](DEVELOPMENT.md) for the full convention with examples.

[Conventional Commits]: https://www.conventionalcommits.org/en/v1.0.0/

- When adding an `## [Unreleased]` section to `CHANGELOG.md`, always add the
  corresponding link reference immediately after the section's last entry,
  pointing to `HEAD` from the latest released version, e.g.:

  ```markdown
  [Unreleased]: https://github.com/AdguardTeam/RulesEditor/compare/vX.Y.Z...HEAD
  ```

  where `vX.Y.Z` is the latest versioned tag in the changelog.

- When making changes to the project structure, ensure the Project
  Structure section in `AGENTS.md` is updated and remains valid.

- If the prompt essentially asks you to refactor or improve existing
  code, check if you can phrase it as a code guideline. If it's
  possible, add it to the relevant Code Guidelines section in
  `AGENTS.md`.

- When a task adds or changes a rule in `AGENTS.md`, the same task MUST
  comply with the new rule — for example, adding a "no ticket numbers in
  comments" rule requires dropping the ticket prefixes from the comments
  in that very change. Reviewers diff the rules against the code.

- After completing the task you MUST verify that the code you've
  written follows the Code Guidelines in this file.

## Code Guidelines

### System Design

Design for a library:

- The library is consumed by other code — never access the filesystem,
  network, or environment unless the caller explicitly opts in.
  Keep side effects out of the default code path.
- Export a stable public API; internal functions and types MUST be
  explicitly marked as private or internal.
- Keep the dependency footprint minimal — every transitive dependency
  becomes a burden on consumers. Prefer built-in APIs over adding
  packages.
- Do not mutate global state (environment variables, process listeners,
  shared singletons) — the consumer may use the library in a
  long-running process alongside other code.
- Provide complete type definitions so the library is usable with
  static type checking and editor autocompletion out of the box.
- Document every public function, class, and type with doc comments —
  consumers should not need to read source code to use the library.
- Handle errors by throwing specific, documented error classes — let the
  consumer decide how to recover.

### Architecture

Universal design principles:

- **Separation of Concerns** — each module handles one aspect of the
  system (editor init, grammar loading, tokenization, highlighting)
- **Single Responsibility Principle** — every file, class, or function
  has one reason to change
- **Dependency Direction** — dependencies point inward; public API
  (`index.ts`) depends on internal modules, never the reverse
- **Explicit Boundaries** — only `src/index.ts` defines the public
  surface; everything else is internal
- **Data Flow Clarity** — WASM loads once → grammar activates →
  tokenizer/editor consumes grammar state
- **Minimize Coupling, Maximize Cohesion** — the tokenizers build on shared
  grammar access (`RegistryManager`, `WasmSource`, `SCOPE_ADBLOCK`) and
  scope resolution (`resolveToken`) instead of reimplementing them
- **Make Invalid States Impossible** — the `Token` enum constrains valid
  token values
- **Observability Built-in** — less critical for a client-side library;
  errors surface via thrown exceptions to the consumer
- **Keep It Boring** — standard patterns (factory, singleton for WASM init)

This project's layers, from top to bottom:

```text
Public API (src/index.ts — re-exports)
     ↓
Features (init-editor.ts, commands/, highlight/, tokenizers/)
     ↓
Shared library (lib/constants, lib/types, lib/errors, lib/utils, lib/registry)
     ↓
Grammar data (src/grammars/*.tmLanguage.json)
     ↓
External deps (codemirror, lezer, vscode-textmate, vscode-oniguruma, style-mod)
```

Public API re-exports features and selected shared-library symbols.
Features may depend on other features, the shared library, and external
deps. Shared library may depend on other shared-library modules, the
grammar data, and external deps. No layer may depend on a layer above it.

### Code Quality

- **JSDoc required** — `jsdoc/require-jsdoc` and
  `jsdoc/require-description` on classes, class properties, functions, and
  methods, plus `jsdoc/require-returns` on functions. Descriptions must be
  complete sentences (`jsdoc/require-description-complete-sentence`).
- **Strict TypeScript** — `strict: true` in `tsconfig.base.json`, which
  enables `noImplicitAny`.
- **Airbnb style** — ESLint extends `airbnb-typescript/base`; follow
  its conventions for imports, naming, and formatting.
- **No modification of linter config** without explicit approval —
  the `eslint.config.mjs` rules are intentional.
- **Error handling** — throw errors; let consumers catch. The
  registry's `ensureRegistry` memoizes its `readyPromise`, so the
  WASM and registry initialization runs at most once per page; the
  try/catch only wraps load failures into `WasmLoadError`.
- **Comments describe the current state** — code comments explain how the
  code works now, not how it got here. Do not reference ticket numbers
  (e.g. `AG-12345`) or change history in comments; the ticket is linked via
  the commit message and the history is recorded by git.
- **Doc comments cover the edge cases** — when behavior differs for a
  supported configuration (read-only editor, custom panel, missing DOM
  node), the JSDoc must say so instead of describing only the default
  path.
- **Keep the export surface honest** — do not export a symbol that has no
  importer; a helper used only inside its own module stays a module-private
  `const` or function. Only `src/index.ts` re-exports the public API.
- **Naming** — files use kebab-case; classes use PascalCase; enums use
  PascalCase with PascalCase members (`Token`, `CosmeticRuleMarker`);
  literal constants (scalars, regexes, data tables such as
  `GRAMMAR_SCOPES` and `HTML_ESCAPES`) use UPPER_SNAKE_CASE, while
  module-level bindings that wrap a constructed CodeMirror value or a
  lookup tree (`tokenTags`, `scopeTree`, `scopeToRawJson`,
  `breakpointField`, `toggleBreakpoint`) keep camelCase.
  **Exception**: TextMate grammar files in `src/grammars/` use the
  `<grammar key>.tmLanguage.json` convention, where `<grammar key>` is a
  `GRAMMAR_SCOPES` key (e.g. `adblock.tmLanguage.json`,
  `js.tmLanguage.json`).

### CodeMirror Integration

The editor composes built-in CodeMirror extensions with consumer-provided
ones; keep the composition predictable and the documented bindings in
sync with the actual keymap.

- **Respect consumer configuration** — when composing built-in CodeMirror
  extensions with consumer-provided ones (`conf.extensions`), rely on the
  extension's defaults instead of passing explicit option values: an
  explicit value emits a facet that clashes with the consumer's own facet
  value and CodeMirror throws `Config merge conflict for field ...`. For
  example, call `search()` without a config rather than
  `search({ top: false })` — the panel defaults to the bottom anyway.
- **Use platform scopes for platform chords** — bind a chord with `win:` /
  `linux:` / `mac:` instead of `key:` when it belongs to one platform.
  `key:` applies on every platform and silently shadows another platform's
  default (e.g. `key: 'Ctrl-k'` also fires on macOS, where `Ctrl+K` is
  "delete to line end"). Name the platform in the JSDoc, README, and
  CHANGELOG when the chord is not universal.
- **Key handlers consume the key when a fall-through would hit a
  destructive or browser default** — a `run` that returns `false` falls
  through to the next binding on the same chord, which may be a
  destructive default (`Shift-Mod-k` is `deleteLine`). On such chords
  return `true` even when the action is a no-op (`preventDefault` alone
  does not stop the fall-through), pin the no-match/no-op path with a
  test, and fall back to a sensible target (e.g. the find field when the
  replace field is missing) instead of consuming the key without any
  effect. Handlers whose fall-through is harmless decline on purpose
  instead: the multi-cursor commands return `false` so `defaultKeymap` can
  still add a bare cursor, and `Escape` is left unconsumed with a single
  cursor so the browser default keeps working.
- **Scope panel shortcuts consistently** — a binding that must keep working
  while the focus is inside the search panel carries
  `scope: 'editor search-panel'`; apply the same scope to sibling bindings
  (save, comment toggle), not only to the search ones.
- **Keep panel chrome out of text selection** — the search panel and the
  editor's dialogs are editor controls, not document content, so a
  double-click or a drag on their buttons and labels must not select their
  text: `init-editor.ts` sets `user-select: none` on `.cm-panel.cm-search`
  and `.cm-panel.cm-dialog`, and `user-select: text` on the form controls
  inside them, so the query stays selectable and copyable — a blanket rule on
  the panel would take that away from the user. Both selectors reach wider
  than the panels the library binds: `cm-dialog` matches every dialog opened
  with CodeMirror's `showDialog` (a consumer's own dialog included, whose
  non-form content loses text selection), and `baseTheme` rules are mounted
  per document root under a class every CodeMirror editor shares, so the rule
  also applies to other editors on the page. The base-theme layer is what
  keeps the rule below consumer themes and overridable; state the whole scope
  in the code comment, the README and the CHANGELOG when the rule changes.
- **Keep marker equality in sync with the rendered DOM** — the gutter reuses
  its elements positionally and keeps the old DOM of a marker when
  `GutterMarker.compare` holds: identity, or the same `constructor` and
  `eq`. A `GutterMarker` subclass whose markers of one factory render the
  same DOM MUST implement `eq` in terms of that factory, not identity.
  Anything that changes what a marker renders (the factory) MUST replace the
  marker objects in the state field: a marker that captures the old factory
  is never equal to one that captures the new factory.
- **Document precedence** — built-in keymaps are registered before
  `conf.extensions`. The AdGuard bindings run at `Prec.high`, so a
  `Prec.high` consumer binding cannot shadow them (at equal precedence the
  earlier extension wins); the stock CodeMirror keymaps (`defaultKeymap`,
  `historyKeymap`, `searchKeymap`) run at the default precedence instead, so
  a `Prec.high` consumer binding does shadow those. Document the precedence
  and the `Prec.highest(...)` escape hatch in the README rather than
  reordering the built-ins, which would silently change behavior for every
  consumer.
- **Docs mirror the keymap** — the README hotkey list and the CHANGELOG
  MUST match the complete set of bindings, including bindings you did not
  touch and per-platform qualifiers; audit the whole list when adding or
  changing a binding.

### Testing

- Tests live in `test/` directory at repo root.
- Test files follow `*.test.ts` naming convention.
- Framework: Vitest (no globals; every file imports `test`/`expect` etc.
  explicitly from `vitest`).
- Default environment is `node`; editor/gutter tests use `@vitest-environment
  jsdom` docblock.
- Tests are plain `test()` calls (no `describe` blocks currently).
- Tokenizer tests verify contiguous coverage, scope stacks, and the
  `comment` token kind.
- No module mocks are used — tests exercise real module code.
- Single-method spies (`vi.spyOn`), global stubs (`vi.stubGlobal`), and
  `vi.fn` callbacks are allowed.
- CodeMirror resolves the platform once, when `@codemirror/view` is first
  evaluated, and jsdom leaves `navigator.platform` empty, so only the
  platform-neutral `key` map resolves there. Platform-specific bindings
  are covered by one file per platform
  (`test/hot-keys-platform-mac.test.ts`,
  `test/hot-keys-platform-windows.test.ts`,
  `test/hot-keys-platform-linux.test.ts`) that stubs `navigator.platform`
  before dynamically importing the editor modules — the platform cannot be
  switched between tests. Real-browser delivery of platform- or
  OS-reserved chords still needs manual verification.
- Extract a helper (`mountEditor`, `pressKey`) once the same
  mount/config/teardown block repeats in several tests — keep the shared
  setup and config in one place instead of copying it into every test.
- Gutter tests assert on the visible `.cm-gutterElement` elements, not on the
  gutter's whole `textContent`: the gutter also holds a hidden spacer that
  renders the same marker factory, so a whole-gutter assertion passes even
  when no line carries a marker.
- Pin the behavior that a test covers: a test that stays green after the
  default value changes, after the default of an optional parameter is
  removed, or after a stale value is reused does not cover it. Assert the
  exact default, call an optional parameter both omitted and empty, and
  assert the new value, not only that the element changed.

### Dependencies

- **Pin all dependency versions explicitly** — do not use version
  ranges that allow automatic upgrades to untested versions. When
  pinning, keep at least the version already resolved in
  `pnpm-lock.yaml` — never downgrade a dependency.
- **Peer dependencies keep semver ranges** — `peerDependencies`
  declare compatibility with the versions the *consumer* installs, so
  they use semver ranges (e.g. `^6.10.3`) instead of exact pins.
  Exact versions would force consumers onto a single patch release
  and break installs (npm `ERESOLVE`).
- **Prefer vanilla solutions** — use the language's standard library
  and built-in APIs when they adequately solve the problem. Only add a
  dependency when it provides significant value over a vanilla
  implementation.
- **Reputable sources only** — dependencies MUST come from
  well-established, actively maintained projects.
- **Avoid unpopular libraries** — do NOT add niche or obscure packages
  with limited community adoption.
- **Minimize dependency count** — each new dependency increases attack
  surface, bundle size, and maintenance burden. Justify every addition.
- **Use the latest stable version** — when adding a new dependency,
  explicitly check the package registry for the latest stable release
  and use it.

**Rationale**: Fewer, well-vetted dependencies reduce security
vulnerabilities, supply chain risks, and long-term maintenance costs.

### Configuration & Documentation

- No runtime configuration — the library is configured via function
  parameters (`initEditor` accepts a config object, tokenizers accept
  a `WasmSource`).
- No environment variables or config files are read at runtime.
- `README.md` documents the public API with usage examples — update it
  when the public interface changes.
- **Every documented config option must be real** — an option kept for
  backwards compatibility after it stopped affecting behavior must say so
  in its JSDoc and in the README table; the docs must not imply behavior
  the code does not implement.
- `AGENTS.md` is the canonical home for project rules; other docs
  (`DEVELOPMENT.md`, `README.md`) link to it instead of restating the same
  rule, so the copies cannot drift.
- `src/grammars/adblock.tmLanguage.json` is generated by
  `pnpm run update-grammars` — do not edit it manually.
  `src/grammars/js.tmLanguage.json` is a hand-maintained placeholder; edit
  it directly.

### Markdown Formatting

All Markdown files MUST pass `pnpm lint:md` (markdownlint, configured in
`.markdownlint.json`; the PR template in `.github/` is excluded via
`.markdownlintignore`). The formatting rules below follow that configuration:

- **Line length**: Keep lines at most 120 characters (enforced by
  markdownlint in `stern` mode). Lines inside fenced code blocks and
  table rows are exempt from this limit (`code_blocks: false`,
  `tables: false`).
- **Unordered lists**: Use dashes (`-`) for bullet points. Indent nested
  list items by 4 spaces.
- **Bold**: Use double asterisks (`**bold**`). Do NOT use underscores
  (enforced by markdownlint `strong-style`).
- **Headings**: Duplicate heading names among sibling headings (same level,
  same parent) are rejected (`no-duplicate-heading` with `siblings_only`);
  identical headings under different parents or levels are allowed.
- **Inline HTML**: Avoid raw HTML in Markdown. The only allowed elements
  are `<a>`, `<p>`, `<details>`, `<summary>`, and `<img>` (enforced by
  markdownlint `no-inline-html`).
- **Trailing spaces**: Do NOT leave trailing whitespace on any line. Do
  NOT use two-space line breaks — use a blank line instead (enforced by
  markdownlint `no-trailing-spaces`).
- **Blank lines**: At most two consecutive blank lines are allowed
  (enforced by markdownlint `no-multiple-blanks`; the CHANGELOG release
  sections use the full two).
- **Bare URLs**: Bare URLs are permitted and do not need to be wrapped
  in angle brackets.
- **Table formatting**: Align table columns with padding so that pipes
  line up with the header row (`table-column-style: aligned`). This
  applies to the separator row as well — pad it with dashes to match
  the column widths.

  Example of correct layout:

  ```markdown
  | Col1   | Col2   |
  | ------ | ------ |
  | Value1 | Value2 |
  ```

  Do NOT use compact single-space tables — they fail the markdownlint
  aligned style check.

**Rationale**: Uniform Markdown formatting improves readability for both
humans and AI agents that consume project documentation.
