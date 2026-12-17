# AdGuard Editor Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [2.0.6] - 2026-12-17

### Fixed

- Double-quoted modifier values that contain commas, such as
  `$reason="Tracker, ads"`, are now highlighted as a single string.
- Trailing whitespace after a modifier now renders as plain text, so a
  trailing space after `$script` keeps the modifier highlighted.

## [2.0.5] - 2026-11-30

### Changed

- The enabled-rule gutter module now owns the default marker factory, its
  product color, and its check mark icon.
- The enabled-rule gutter reuses the rendered marker DOM of a line when its
  marker did not change, so toggling a rule no longer redraws the markers
  below it, and undo, redo or loading a rule list no longer redraws every
  marker. A marker factory change still redraws every marked line.

### Fixed

- `Alt+Up` / `Alt+Down` and dragging lines with the mouse now keep the
  enabled-rule markers on their rules instead of leaving them on the line that
  takes the moved rule's place.

## [2.0.4] - 2026-11-11

### Added

- The search panel shows the position of the selected match and the number of
  matches in the whole document (e.g. `3 of 12`) next to the search field.
  A match selected with Find next or Find previous is numbered even when it
  overlaps another match, and the count updates after a short pause in typing.
  Turn it off with the `withSearchMatchCount: false` option of `initEditor`.
  The texts are translatable through `EditorState.phrases`.
- `MissingBreakpointFieldError`, thrown by `getRulesFromEditor` and
  `setEditorValue` when the editor has no enabled-rule field.
- `setEditorValue` accepts `null` for `markerOptions.color` or
  `markerOptions.innerHTML` to reset that part of the marker to the value the
  editor was created with: the matching `initEditor` option, or the library
  default when it was omitted. The empty string means "keep".

### Changed

- Replace All on a large rule list with enabled rules no longer takes
  seconds.
- Editing a large rule list with many enabled rules no longer computes the
  carried markers twice per change or walks the marker set once per changed
  range to find them.
- The `toggleRule` callback now also runs when the comment toggle empties a
  marked comment line and removes its marker.
- `getRulesFromEditor` and `setEditorValue` now throw a
  `MissingBreakpointFieldError` that names the `withBreakpoints` option when
  the editor has no enabled-rule field. The error extends `RangeError`, so a
  consumer that catches `RangeError` keeps working and can narrow the failure
  with `instanceof`. `setEditorValue` used to replace the text of such an
  editor; `getRulesFromEditor` threw the generic CodeMirror "field is not
  present" error instead.

### Fixed

- `markerColor` now changes the color of the default gutter marker icon, and
  the `color` of `setEditorValue` does too. Two editors with different colors
  and no `markerHTML` no longer look the same.
- The default gutter marker icon now has the `#67B279` fallback for
  `--stroke-icons-product-icon-default`: its path used the variable with no
  fallback before. A custom `markerHTML` without `markerColor` now follows the
  page variable instead of the fixed `#67B279`, so a page that sets the
  variable themes it too.
- `setEditorValue` keeps the marker of the editor when `markerOptions` is
  omitted or sets neither field (only `undefined` or `''`), so a load no longer
  resets a custom `markerHTML` to the default icon. A non-empty `color` or
  `innerHTML` now changes only that part of the marker and keeps the other
  part: a color-only call keeps a custom `markerHTML`, and an HTML-only call
  keeps the current color. Before, such a call replaced the whole marker, and
  the field it left out fell back to the default.
- `Shift+Alt+Down` (`Cmd+Option+Down` on macOS) on a multi-line selection
  now keeps every enabled-rule marker of the copied block on its line. Before,
  only the first line kept its marker and the other markers moved onto the
  copy.
- `Alt+Up` now keeps the enabled-rule marker of the line that moves up, and
  `Ctrl+D` / `Cmd+D` on the first line keeps the marker of the line that
  moves up as well. Deleting a line removes its own marker together with the
  line, and one undo restores both: undo after `Ctrl+D` on the first line or
  after `Alt+Up` no longer restores the wrong rule's flag.
- `Backspace` on a selection through a line break, `Delete` on an emptied
  line, and a cut without a selection now drop the marker of the line they
  remove instead of moving it onto the next rule. A cut without a selection
  drops the marker on the last line too.
- Pressing `Enter` at the start of an enabled rule, indented or not, now
  keeps the marker on the rule, which the line break pushes down, instead of
  leaving it on the new empty line. Undo and redo restore the marker together
  with the rule.
- A dropped line break at the start of an enabled rule now keeps the marker
  on the rule that the drop pushes down, like `Enter` and a paste. A dragged
  line no longer moves the marker of the rule at the drop point onto the
  dropped text.
- `setEditorValue` now replaces the text and restores the enabled-rule
  markers in one transaction, so `onChange` sees the loaded rules with their
  markers. It restores an enabled flag for every non-empty line, including a
  comment line, so the flag survives a `getRulesFromEditor` →
  `setEditorValue` round-trip, and it clears the undo history: a programmatic
  load creates no undo step, and an undo cannot replay an edit made before
  the load onto the loaded document.
- `setEditorValue` now counts marker positions on the normalized line breaks,
  so a rule that ends in `\r` (a CRLF list split on `\n`) no longer leaves a
  marker past the end of its line or throws on the next edit.
- An ordinary edit that empties a rule line no longer drops its enabled
  marker; the marker is removed only when the line is deleted or when the
  comment toggle empties it.
- A `Ctrl+A` → `Ctrl+/` toggle on a large document no longer maps each line
  through the whole change set, so the toggle and its undo stay fast.

## [2.0.3] - 2026-10-22

## [2.0.3-beta.2] - 2026-10-21

### Changed

- Enabled-rule gutter markers now use a per-editor factory: two editors on
  one page can render different marker colors and HTML, and `setEditorValue`
  changes the markers of the editor it is called on only. The `markerColor`
  and `markerHTML` options of `initEditor` apply to the editor it creates.

### Fixed

- The comment toggle (`Ctrl+/` / `Cmd+/`) keeps a rule's enabled state
  across a comment and uncomment cycle: the marker changes only for the lines
  whose rule state flips, so an enabled rule gets its marker back when it is
  uncommented, and the `toggleRule` callback fires again. A comment in a mixed
  selection gets no marker, and a line that becomes empty is not marked. A
  marker that already sat on a line is dropped when the toggle empties that
  line. The marker change is part of the same undo step as the text change. The
  load path restores an enabled flag only for a line that can hold a marker, so
  an empty or comment rule stays disabled.
- `Ctrl+/` / `Cmd+/` is now a no-op in a read-only editor: it changes no
  text, toggles no enabled-rule marker, and calls no `toggleRule` callback,
  but still consumes the key.
- The comment toggle (`Ctrl+/` / `Cmd+/`) no longer comments an extra line
  when a non-empty selection ends exactly at the start of a line: only the
  lines the selection actually touches are toggled.
- `setEditorValue` now clears the enabled-rule markers of the previous
  content, so a rule that becomes disabled no longer stays enabled. A
  programmatic load creates no undo step at all: neither the content
  replacement nor the marker restore is recorded.

## [2.0.3-beta.1] - 2026-10-16

### Fixed

- The search panel and the editor's dialogs no longer let a double-click or
  a drag select the text of their buttons and labels; their form controls
  (`input`, `textarea`, `select`) keep the browser's text selection, so a
  query stays selectable and copyable. The rule covers every dialog opened
  with CodeMirror's `showDialog` and, as a base theme, also applies to other
  CodeMirror 6 editors on the same page.

## [2.0.3-beta.0] - 2026-10-14

### Added

- `conf.autofocus` option for `initEditor` — pass `autofocus: false` when the
  host page manages focus itself (e.g. several editors on one page), so the
  editor does not steal focus on creation.
- Shortcuts of the previous (Ace-based) editor, restored in place of the
  CodeMirror defaults that reused the same chords: `Ctrl+K` / `Ctrl+Shift+K`
  on Windows/Linux find the next / previous match (`Ctrl+Shift+K` was
  "delete line"), `Ctrl+L` / `Cmd+L` opens go to line,
  `Cmd+Option+ArrowUp` / `Cmd+Option+ArrowDown` on macOS copy lines up /
  down (was "add cursor above / below"), and `Ctrl+D` / `Cmd+D` deletes the
  current line (was "select next occurrence").
- Multi-cursor keyboard shortcuts matching the previous Ace-based editor:
  `Ctrl+Alt+Up` / `Ctrl+Alt+Down` add a cursor above / below, their `Shift`
  variants move the last cursor instead (with a single cursor the first press
  adds one, as in Ace), and `Ctrl+Alt+Left` / `Ctrl+Alt+Right` (with `Shift` to
  move instead of add) select the previous / next occurrence of the selection,
  starting from the word under or next to the cursor. Letters, digits and
  combining marks are matched with Unicode property escapes, so non-ASCII
  domains and decomposed text are supported, and cursors never land inside a
  surrogate pair or a combining sequence. The bindings take precedence over
  CodeMirror's `defaultKeymap`, and the chords are swallowed even when a
  command declines, so they never reach the browser. A selection that spans
  several lines is moved by the line commands instead of being merged with its
  shifted copy; the occurrence search reads the document in bounded windows
  rather than copying it whole on every keypress, and takes its needle from the
  document itself so a multi-line selection matches with any line separator.
  As in Ace, the shortcuts use `Ctrl+Alt` on macOS too — `Cmd+Alt` is taken by
  the browsers' previous/next tab; `Esc` collapses back to a single cursor, and
  with only one cursor and nothing to collapse it does not mark the key event
  as handled, so the browser default is not swallowed either
  [AdguardBrowserExtension#3607].
- `withMultipleSelections` option for `initEditor` (default `true`); pass
  `false` to disable multi-cursor editing, which also leaves the multi-cursor
  shortcuts unbound.
- `HotkeyMode` type, the `'windows' | 'mac'` union `conf.hotkeys.mode` uses,
  exported so the config and the keymap builder cannot drift apart.

### Changed

- `Ctrl+/` / `Cmd+/` now toggles the adblock comment (and the enabled-rule
  marker) for the line under every cursor, not only for the main one.

### Fixed

- Search hotkeys are restored in the editor: `Ctrl+F` opens the search panel
  and `Ctrl+H` opens it with the focus in the replace field ("find &
  replace") — on macOS `Cmd+H` is reserved by the OS/browser, so find &
  replace there is covered by `Ctrl+Alt+F` / `Cmd+Alt+F`, which is bound on
  every platform. The editor is now focused on initialization, so the
  shortcuts work immediately after the editor is opened, and the search
  panel is rendered at the bottom of the editor. When the panel has no
  replace field (a read-only editor or a custom search panel), the shortcut
  focuses the find field — or the first input of a custom panel — instead
  of being swallowed.
- The save (`Ctrl+S` / `Cmd+S`) and comment-toggle (`Ctrl+/` / `Cmd+/`)
  shortcuts now also work while the focus is inside the open search panel,
  instead of falling through to the browser.
- `Ctrl+D` / `Cmd+D` (delete line) is consumed as a no-op in a read-only
  editor instead of falling through to CodeMirror's "select next
  occurrence", which moved the selection.
- Multi-line editing with modifier+click (`Ctrl+click` on Windows/Linux,
  `Cmd+click` on macOS) works again: it was lost in the CodeMirror 5 → 6
  migration, where the editor was created without multi-selection support, so
  every selection was collapsed to a single cursor
  [AdguardBrowserExtension#3607].

## [2.0.2] - 2026-09-07

### Fixed

- Redo via `Ctrl+Shift+Z` (`Cmd+Shift+Z` on macOS) now works on every
  platform; previously `historyKeymap` left the shortcut unbound on
  Windows, so the redo hotkey did nothing there.

## [2.0.1] - 2026-08-19

## [2.0.0] - 2026-07-10

### Added

- `inspectLine` utility returning per-token segments with TextMate scope stacks
- Public error classes: `WasmLoadError`, `GrammarNotFoundError`, `UnknownThemeError`
- `TokenSegment` type and `WasmSource` type
- `normalizeTokens` exported for custom tokenization pipelines
- Display-only HTML renderer: `renderTokensToHtml`, `renderRuleToHtml`,
  `getHtmlRenderer`, and `mountHighlightStyle` — tokenize a rule and produce
  colorized HTML with editor-identical syntax highlighting, no CodeMirror
  instance required
- `SearchHighlightOptions` type for `getHtmlRenderer` and `renderTokensToHtml`
  to allow specifying a search term and CSS class for highlighting search hits
  in the rendered HTML. The `searchTerm` is HTML-escaped, and the `searchClassName`
  is applied to each matched chunk.

### Changed

- **Breaking:** Migrated editor from CodeMirror 5 to CodeMirror 6; `initEditor`
  now returns `EditorView` with a new configuration shape
- **Breaking:** Token enum values aligned with `@lezer/highlight` tag taxonomy
  (e.g. `Def` → `Definition`, `String2` → `Regexp`, `Tag` → `TagName`)
- **Breaking:** WASM backend changed from `onigasm` to `vscode-oniguruma` +
  `vscode-textmate`; the library no longer exports a `wasm` URL — pass a
  flexible `WasmSource` instead
- **Breaking:** `getFullTokenizer` renamed to `getTokenizer`
- **Breaking:** `HighlightMode` is now `'full' | 'none'`
- **Breaking:** CodeMirror packages (`@codemirror/*`, `@lezer/*`) moved to
  `peerDependencies`; the consumer's bundler must supply them
- **Breaking:** Removed `configureEditorMode` and `EDITOR_DEFAULT_MODE` — syntax
  highlighting is now always active
- The package now ships with a standards-compliant `exports` map and emitted
  type declarations under `dist/types`
- Editor commands (comment toggle, line move/copy, search) now use CodeMirror 6
  built-ins
- Grammars are now optimized at build time via `oniguruma-parser`
- Grammars are updated

### Removed

- `RulesBuilder` and all rule-construction exports (`RuleType`, `DnsRuleType`,
  `BlockContentTypeModifiers`, `UnblockContentTypeModifier`, `DomainModifiers`,
  `ExceptionSelectModifiers`, `BlockRequestRule`, `UnblockRequestRule`,
  `NoFilteringRule`, `Comment`, `CustomRule`, `DNSRule`).
- `simpleTokenizer` and the `highlight: 'simple'` editor strategy.
- `renderRuleToHtml` (use the async `getHtmlRenderer` instead).
- Dependencies `@adguard/tsurlfilter` (and transitive `@adguard/scriptlets`),
  `is-valid-domain`, `path-browserify`, `util`.

### Fixed

- Comment toggle no longer marks comment-only lines as enabled
- `BlockRequestRule` and `UnblockRequestRule` now correctly include the `important` modifier in rule output
- `NoFilteringRule` no longer appends a trailing `$`

## [1.3.3] - 2026-06-08

- Fix @adguard/scriplets dependency

## [1.3.2] - 2026-06-03

- Export `normalizeTokens` from the package

## [1.3.1] - 2026-02-05

- Fix bug with moving lines up and down

## [1.3.0] - 2025-12-01

- Refactor initEditor, add modes for work with gutter markers and hotkey for macOS

## [1.2.10] - 2024-09-03

- Add multiplatform support for comment and save hotkey

## [1.2.9] - 2024-09-02

- Add hotkeys support for editor

## [1.2.8] - 2024-04-01

- Add a check to ensure that the tokenizer correctly returns a null token
  and the original string in cases where the cosmetic rules' marker logic
  would not be applicable.

## [1.2.7] - 2024-03-26

- Changed the `isBlockingRule` property in the `DNSRule` class to public.

- Fixed a bug in the `buildRule` for `BlockRequestRule` and `UnblockRequestRule`
  function where using the `important` modifier resulted in an empty string.
  The function now properly considers and integrates the `important` modifier,
  ensuring accurate rule construction.

- Fixed a bug in the `buildRule` method for `NoFilteringRule`, where it
  previously added an unnecessary `$` at the end of the rule. The method has been
  updated to omit the `$`, aligning the output with the correct rule syntax and
  expected behavior.

## [1.2.6] - 2024-02-26

### Changed

- Split RequestRule to two separate classes for block and unblock rules
- Refactor some strings to consts

## [1.2.5] - 2024-02-16

### Changed

- fix noFiltering parsing

## [1.2.4] - 2023-06-12

### Changed

- fix comment parsing

## [1.2.3] - 2023-06-12

### Changed

- add validation support for dns rules

## [1.2.2] - 2023-06-12

### Changed

- refactor `getDnsRule -> getDnsRuleByType` for dns rules.


## [1.2.1] - 2023-01-12

### Changed

- export `DNSRule` builder.
- fix `getRuleFromRuleString` for dns rules.

## [1.2.0] - 2023-27-11

### Changed

- `RulesBuilder` add `getDnsRule()`.
- `RulesBuilder` add support for DNS rules.


## [1.1.1] - 2023-11-10

### Changed

- `RulesBuilder` bug fixes.


## [1.1.0] - 2023-10-24

### Changed

- `RulesBuilder` class.


## [1.0.0] - 2023-10-12

### Changed

- `initEditor()`, `simpleTokenizer()` and `getTokenizer()` methods.

[Unreleased]: https://github.com/AdguardTeam/RulesEditor/compare/v2.0.6...HEAD
[2.0.6]: https://github.com/AdguardTeam/RulesEditor/compare/v2.0.5...v2.0.6
[2.0.5]: https://github.com/AdguardTeam/RulesEditor/compare/v2.0.4...v2.0.5
[2.0.4]: https://github.com/AdguardTeam/RulesEditor/compare/v2.0.3...v2.0.4
[2.0.3]: https://github.com/AdguardTeam/RulesEditor/compare/v2.0.3-beta.2...v2.0.3
[2.0.3-beta.2]: https://github.com/AdguardTeam/RulesEditor/compare/v2.0.3-beta.1...v2.0.3-beta.2
[2.0.3-beta.1]: https://github.com/AdguardTeam/RulesEditor/compare/v2.0.3-beta.0...v2.0.3-beta.1
[2.0.3-beta.0]: https://github.com/AdguardTeam/RulesEditor/compare/v2.0.2...v2.0.3-beta.0
[2.0.2]: https://github.com/AdguardTeam/RulesEditor/compare/v2.0.1...v2.0.2
[2.0.1]: https://github.com/AdguardTeam/RulesEditor/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/AdguardTeam/RulesEditor/compare/v1.3.3...v2.0.0
[1.3.3]: https://github.com/AdguardTeam/RulesEditor/compare/v1.3.2...v1.3.3
[1.3.2]: https://github.com/AdguardTeam/RulesEditor/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/AdguardTeam/RulesEditor/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/AdguardTeam/RulesEditor/compare/v1.2.10...v1.3.0
[1.2.10]: https://github.com/AdguardTeam/RulesEditor/compare/v1.2.9...v1.2.10
[1.2.9]: https://github.com/AdguardTeam/RulesEditor/compare/v1.2.8...v1.2.9
[1.2.8]: https://github.com/AdguardTeam/RulesEditor/compare/v1.2.7...v1.2.8
[1.2.7]: https://github.com/AdguardTeam/RulesEditor/compare/v1.2.6...v1.2.7
[1.2.6]: https://github.com/AdguardTeam/RulesEditor/compare/v1.2.5...v1.2.6
[1.2.5]: https://github.com/AdguardTeam/RulesEditor/compare/v1.2.4...v1.2.5
[1.2.4]: https://github.com/AdguardTeam/RulesEditor/compare/v1.2.3...v1.2.4
[1.2.3]: https://github.com/AdguardTeam/RulesEditor/compare/v1.2.2...v1.2.3
[1.2.2]: https://github.com/AdguardTeam/RulesEditor/compare/v1.2.1...v1.2.2
[1.2.1]: https://github.com/AdguardTeam/RulesEditor/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/AdguardTeam/RulesEditor/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/AdguardTeam/RulesEditor/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/AdguardTeam/RulesEditor/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/AdguardTeam/RulesEditor/releases/tag/v1.0.0

[AdguardBrowserExtension#3607]: https://github.com/AdguardTeam/AdguardBrowserExtension/issues/3607
