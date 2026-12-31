# Contributing to LinkUnbound (WeslyG)

This guide is for [WeslyG/LinkUnbound](https://github.com/WeslyG/LinkUnbound), a fork of [rgdevment/LinkUnbound](https://github.com/rgdevment/LinkUnbound). Send changes for this fork to `main` here. See the [privacy policy](PRIVACY.md) for how routing, local storage and network requests work.

## How Can I Contribute?

### Share Feedback

- **Use the app** — The most valuable feedback comes from real users.
- **Report issues** — If something doesn't work, [let us know](https://github.com/WeslyG/LinkUnbound/issues).
- **Suggest improvements** — Have an idea? [Open an issue](https://github.com/WeslyG/LinkUnbound/issues/new).

### Report Bugs

For security or privacy concerns, follow the [security policy](SECURITY.md). Keep sensitive details out of public issues.

1. Search [existing issues](https://github.com/WeslyG/LinkUnbound/issues).
2. For a new issue, include a short description, steps to reproduce, the LinkUnbound version and your OS version. Use example domains and redact private details from screenshots.

### Contribute Code

1. **Fork** the repository.
2. Start from the current `main` branch of this fork.
3. **Create a branch** from it, named `kind/what` (`git checkout -b feat/my-improvement`).
4. **Make your changes** following the style guide below.
5. **Run checks:**

   ```sh
   cargo fmt --all
   cargo clippy --workspace --all-targets
   cargo test --workspace
   npm run lint --prefix app && npm test --prefix app
   ```

6. **Open a Pull Request** to the branch you started from.

### Translate

LinkUnbound supports English, Russian and Spanish. See [Adding a translation](#adding-a-translation) to help bring it to more languages.

### Improve Documentation

Found something confusing? Missing information? PRs welcome.

---

## Architecture

The application ships two binaries.

- `linkunbound-shell` runs the tray or menu bar, picker and notifications. When the OS hands a link to a second instance, it forwards the link to the running one.
- `linkunbound-settings` opens the settings window. It can also check for updates, install an update or refresh domain lists in the background.

On Windows these executables are named `linkunbound-weslyg-shell.exe` and `linkunbound-weslyg-settings.exe`.

**Windows.** A named pipe connects new instances to the resident process. The installer registers the fork as `LinkUnbound (WeslyG)` with ProgID `LinkUnboundWeslyGURL` and the `linkunbound-weslyg://` scheme. Windows lets the user choose the default browser. The fork stores settings under `%LOCALAPPDATA%\LinkUnboundWeslyG`.

**macOS.** The bundle's `CFBundleExecutable` is the resident, so Launch Services starts it — or talks to the running copy — for every link. Nothing arrives on the command line: links, documents, launches and reopens come in as Apple Events (`GURL`, `odoc`, `oapp`, `rapp`) — `linkunbound://` among the links, declared in `Info.plist` beside `http` and `https` — and the launch event says whether the session started the app as a login item, which is what keeps the settings window closed at sign-in. A Unix socket under `~/Library/Application Support/LinkUnbound/` carries links handed over from a terminal. Default-browser registration goes through `NSWorkspace.setDefaultApplication` for `http`, `https` and the web document types, which the system confirms with its own prompt; the browser that held the links before is remembered and gets them back on unregistering. Login items use `SMAppService`. A browser is started through `open` either way — plainly for a bare link, as an instance of its own when a private window or a profile rides along — so Launch Services starts it and it answers for its own permissions rather than for LinkUnbound's. The web document types are declared as an alternate opener: double-clicking an `.html` keeps opening wherever it did until the person chooses. The app runs as `LSUIElement`, so it lives in the menu bar instead of the Dock, and the picker floats above every Space, full-screen apps included.

---

## Project Structure

LinkUnbound is a Cargo workspace. Two binaries ship in one package: the
resident, which owns the tray, the picker and the notice, and the settings
window, which opens on demand.

```text
LinkUnbound/
  crates/
    linkunbound-core/     # Pure Rust: URLs, rules, browsers, preferences, the update feed
    linkunbound-win/      # Windows: registration, detection, icons, start-up, the Win32 calls
    linkunbound-mac/      # macOS: Launch Services, Apple Events, icons, login item (objc2)
    linkunbound-shell/    # The resident: Slint picker and notice, tray, single instance
      ui/shell.slint      # The picker in its two looks, and the notice
      examples/preview.rs # The picker on its own, for design work
  app/
    src/                  # The settings window, in React
    src-tauri/            # Its Tauri side: commands, health, updates, the Store
      capabilities/       # What the front end is allowed to call
      nsis/hooks.nsh      # The Windows installer's hooks (1.x removal, registration)
      msix/               # The Store package manifest
  scripts/                # sidecar.sh builds the resident for the bundler; third-party.mjs the notices
  .github/workflows/      # ci, rules, bundle, release, feed, mutants
```

**Key conventions:**

- Business logic lives in `crates/linkunbound-core`. It depends on neither
  Tauri nor any platform API, and CI enforces that each crate builds alone.
- The core never prints. The picker would inherit the output as garbage.
- `unsafe` is forbidden workspace-wide. The platform crates declare
  `allow(unsafe_code)` in a short list of audited files, and CI fails when it
  appears anywhere else.
- The resident never writes the registry or Launch Services. Registration is
  the installer's and the settings window's.
- The settings backend returns catalogue keys for errors. Provide a message
  for each key in all three languages.
- Four consecutive comment lines are prose and fail the build.

---

## Development Setup

### Requirements

- [Rust](https://rustup.rs) stable, with `rustfmt` and `clippy`
- [Node.js](https://nodejs.org) current LTS, as selected by [`.nvmrc`](.nvmrc)
- For Windows builds: Windows 10/11, Visual Studio 2022 (Desktop development
  with C++) and the WebView2 runtime, which ships with Windows 11
- For macOS builds: macOS 13 (Ventura) or newer with Xcode 15+

### Getting Started

```sh
git clone https://github.com/WeslyG/LinkUnbound.git
cd LinkUnbound
npm ci
npm ci --prefix app
```

### Running

The settings window bundles the resident as a sidecar, so the resident is
built first; without it the Tauri build stops at once.

```sh
bash scripts/sidecar.sh          # builds the resident into app/src-tauri/binaries/
cd app && npm run tauri dev      # the settings window, with hot reload
```

The resident on its own: `cargo run -p linkunbound-shell -- https://example.org`
opens the picker for that link; `cargo run -p linkunbound-shell --example preview`
opens it with sample rows and no resident (`--sheet`, `--light`, `--twelve`,
`--update`, `--stage=getting`, `--notice` show the other states).

Build a release with `npm run tauri build` from `app/`, never with
`cargo build` alone: the latter does not rebuild the front end and produces a
binary whose window opens empty. A debug settings binary is a console
application and dies with the console it was started from.

### Common Commands

| Command                                      | What it does                                   |
| :------------------------------------------- | :--------------------------------------------- |
| `cargo fmt --all`                            | Format the Rust sources                        |
| `cargo clippy --workspace --all-targets`     | Lint the Rust sources                          |
| `cargo test --workspace`                     | Run the Rust tests                             |
| `cargo deny check`                           | Audit licences and advisories                  |
| `npm run lint --prefix app`                  | Lint and format the front end                  |
| `npm test --prefix app`                      | Run the front-end tests                        |
| `npm run lint:md`                            | Lint the Markdown                              |
| `npm run notices`                            | Rewrite THIRD-PARTY-BUNDLED.md from the lockfiles |
| `cargo mutants -p <crate>`                   | Hunt for mutants the tests miss                |
| `npm run mutants --prefix app`               | The same, for the front end                    |

---

## Style Guide

- **Modern Rust** — edition 2024, and let the type system carry the invariants.
- **Descriptive names** — code should read like prose.
- **No comments** — write one only where a future reader would be surprised
  without it: a hidden constraint, a workaround, a subtle invariant. One line.
- **No comment prefixes** — no `TODO`, `NOTE`, `FIX`.
- **English everywhere** in code, identifiers and comments.
- **KISS** — keep it simple.

### Commits and the checks that run before them

Subjects follow [Conventional Commits](https://www.conventionalcommits.org/)
(`feat:`, `fix:`, `docs:`, `ci:`…), on one line with nothing under it, under 112
characters: a subject can become the squash title, and GitHub ends that with the
pull request's number. A squash keeps only that title, number included, so it is
held to the same shape, under 120.

A branch is named `kind/what`, in lowercase, where the kind is one of the commit
types above, `hotfix` or `release`, as in `feat/picker-tiles`. Its name is public
from its first push and stays in its pull request after that.

`scripts/rules.sh` holds the conventions a person can break in a second: four
lines of comment in a row, a file grown past what anybody reads through, Spanish
where the code should be English or Spanish that is not neutral, the core
printing to a terminal the picker inherits or panicking where it should answer,
and unsafe outside the files audited for it. `scripts/commits.sh` holds the
shape and the length of a subject, and the shape of a branch name. Run either whenever you like; the `npm ci`
at the root of a fresh clone also points git at `hooks/`, which is the same as:

```sh
git config core.hooksPath hooks
```

That gives you three. `pre-commit` runs the conventions, the name of the branch
being committed on, `cargo fmt --all --check` and biome, in about two seconds,
and reminds you to run `npm run notices` when a lockfile is staged without the
third-party notices. `commit-msg` weighs the subject and refuses lines under it
while the fix is still an `--amend` rather than a rebase. `pre-push` runs the
conventions again, the name each branch takes on the remote and the subjects of
everything you are about to send, and when what you send is a tag it asks
`scripts/news.sh` whether `app/src/news.json` says
what changed in that version: the window Settings opens with after an update is
the only place the app says it. A candidate is exempt, and so is a patch whose
minor release already has its entry, since the window tells that release's news
again. Nothing slower goes in any of them: the suite, clippy and the build belong
to CI.

`.github/oversized.txt` holds every file already past the 1500-line ceiling, and
what is above it only shrinks. `.github/not-this-spanish.txt` holds the words the
Spanish a person reads may not use.

---

## Adding a Translation

The interface supports English, Russian and Spanish. Settings → Application lets users select a language or follow the system language. Unsupported system languages fall back to English.

- The picker, tray, notices and update strip use `crates/linkunbound-core/src/i18n.rs`.
- Settings and the welcome screen use `app/src/i18n.ts` and `app/src/i18n.ru.ts`. Keep the same keys and placeholders in all three languages.

When adding a language, update both catalogues, the language selector and the locale mapping in Rust and TypeScript. Run the translation tests before submitting a pull request.

## License and contributions

See [LICENSE](LICENSE) for the software license. The [CLA](CLA.md) and [commercial terms](COMMERCIAL.md) describe the original project. The upstream CLA workflow is disabled in this fork.
