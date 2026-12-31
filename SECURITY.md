# Security policy for LinkUnbound (WeslyG)

This policy applies to [WeslyG/LinkUnbound](https://github.com/WeslyG/LinkUnbound) on Windows and macOS. Check the [latest stable release](https://github.com/WeslyG/LinkUnbound/releases/latest) when identifying your version.

## Contact the maintainer

The maintainer of this fork is [@WeslyG](https://github.com/WeslyG).

- **Security or privacy concerns** — Keep the details private. If the fork's [Security page](https://github.com/WeslyG/LinkUnbound/security) offers **Report a vulnerability**, use that private form. Otherwise, ask @WeslyG for a private contact channel in [Issues](https://github.com/WeslyG/LinkUnbound/issues/new). Use only a neutral title such as “Private contact request” and omit technical details.
- **Ordinary bugs and feature requests** — Search [Issues](https://github.com/WeslyG/LinkUnbound/issues) first. If necessary, open a new issue with your OS and app version and describe what happened.

Do not post real links, tokens, screenshots with private information, logs or settings files publicly. In a private conversation, use a minimal example with fictional addresses and explain the expected behavior, what happened and what data could be affected.

## What the app handles

LinkUnbound processes links that the system or another application passes to it. Browsers can handle navigation internally. See the [privacy policy](PRIVACY.md) for local storage, retention and network controls.

- **Routing** — The app matches links against rules and cached lists locally, then passes the destination to the chosen browser. It does not upload your rules, browser list or diagnostics to the maintainer.
- **Stored addresses** — Exact-address rules and custom list URLs can include private query parameters. Configuration files are plain text under your OS account. Keep secrets out of both types of address.
- **Local diagnostics** — The app keeps no browsing history. It records the time of the last successful opening and keeps up to 200 error entries. Hostnames and diagnostic details can remain after redaction.

## Links from other applications

The Windows fork registers `linkunbound-weslyg://open?url=<link>`. On macOS the address is `linkunbound://open?url=<link>`. These schemes allow an application to pass a web link to LinkUnbound even if another browser is the default.

The inner link must use HTTP or HTTPS and have a host. LinkUnbound applies your routing rules, including the fallback browser, so a link can open without showing the picker. Only allow sites you trust to open these links.

## Network requests

The app checks the [WeslyG release feed](https://raw.githubusercontent.com/WeslyG/LinkUnbound/manifest/release-manifest.json). When you choose **Update**, the app downloads the installer from the fork's releases and checks its version and signature before installation.

LinkUnbound downloads domain lists over HTTPS when you save a URL source, request a refresh or save a rule that needs a missing list. Scheduled refresh is optional and off by default. A change to a list can affect where links open. Choose sources you trust and review rules that rely on them.
