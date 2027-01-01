---
title: "Projects"
eyebrow: "Pull request"
description: "My projects, each one a diff: the annoyance first, then what I built. Security and privacy tools, a macOS app, and links to the code."
projects:
  - slug: "ekpause"
    name: "EkPause"
    lang: "Swift"
    year: "2026"
    license: "MIT"
    stack: ["Swift", "SwiftUI", "AppKit", "macOS 13+"]
    live: "https://harshdeepsinghin.github.io/ekpause/"
    url: "https://github.com/harshdeepsinghin/ekpause"
    before: "Twenty minutes go by and your eyes are still glued to the screen."
    after: "A native macOS menu-bar app for the 20-20-20 rule: every 20 minutes, look 20 feet away for 20 seconds. It holds the break during calls, recordings, presentations and full-screen video."
    note: "No third-party dependencies and no network calls. Settings and stats stay on the machine. Runs on Apple Silicon and Intel. Each release has a SHA-256 file. The builds are ad-hoc signed and not notarized; the README says why."

  - slug: "extension-audit"
    name: "ExtensionAudit"
    lang: "TypeScript"
    year: "2026"
    license: "MIT"
    stack: ["Next.js 16", "FastAPI", "Python 3.12+", "Static analysis"]
    url: "https://github.com/harshdeepsinghin/extension-audit"
    before: "You install a browser extension because it's useful, with no real idea what else it can read."
    after: "A tool you run on your own computer. Give it a Chrome extension (Web Store ID, CRX or ZIP file, or manifest). It reads the permissions and the shipped JavaScript and gives a risk score from 0 to 100."
    note: "11 rules, and every weight in the score is written down. You can also import a list (CSV) of people and the extension IDs they use, to see who carries the most risk. It does not run the extension and it has no login, so keep it on one admin's computer."

  - slug: "backscroll"
    name: "BackScroll"
    lang: "TypeScript"
    year: "2026"
    license: "AGPL-3.0"
    stack: ["React", "Vite", "TypeScript", "Ollama"]
    url: "https://github.com/harshdeepsinghin/backscroll"
    before: "Instagram hands you a data export and calls it your data. Most tools only count what's in it."
    after: "BackScroll reads the export on your device and works out what the records mean: searches, creators, link domains and your own words. Every claim is marked Fact, Pattern or Inference and tied to its evidence."
    note: "No account. Nothing leaves the tab unless you connect a hosted model. Handles Devanagari, Tamil, Arabic, CJK and Hinglish text. Works without a model, or with a local Ollama server."

  - slug: "sentriage"
    name: "SenTriage"
    lang: "Python"
    year: "2026"
    stack: ["Python", "Trivy", "Ollama", "NVD / OSV"]
    url: "https://github.com/harshdeepsinghin/SenTriage"
    before: "A vulnerability scanner dumps raw JSON and calls it a report."
    after: "SenTriage groups Trivy findings into one task per upgrade, adds data from NVD and OSV to each task, and writes a Markdown report."
    note: "The repository score uses fixed rules, with no language model in the number. The text can come from a local Ollama model or a hosted one."

  - slug: "queryjump"
    name: "QueryJump"
    lang: "JavaScript"
    year: "2026"
    license: "MIT"
    stack: ["Manifest V3", "Chrome", "Firefox", "Brave", "Edge"]
    url: "https://github.com/harshdeepsinghin/QueryJump"
    before: "Selecting a phrase and reaching for another tab just to search it is four extra moves too many."
    after: "Select text, press Alt + S, and the search opens in the foreground or in a background tab, with Google, DuckDuckGo or a custom URL."
    note: "About 22 KB zipped, no dependencies, no build step. No tracking, no analytics, no data collection."

  - slug: "moneyinfuture"
    name: "MoneyInFuture"
    lang: "Astro"
    year: "2026"
    stack: ["Astro", "JavaScript", "Cloudflare Workers", "D1", "KaTeX"]
    live: "https://moneyinfuture.com"
    before: "Most finance calculators bury the answer under ad trackers, and too many divide the annual rate by 12 when compounding monthly."
    after: "25 finance calculators for mutual funds, SWP, retirement, FIRE, goals, portfolio and loans, with a tax setting in the SIP and lump sum ones. What you type, and the CSV and JSON exports, stay in the browser."
    note: "Compounds with the monthly rate (1 + annualRate)^(1/12) − 1. Works in USD, GBP, EUR, INR and more. No ad trackers. An educational tool, not financial advice. The code is private."

  - slug: "dotfiles"
    name: "dotfiles"
    lang: "Shell"
    year: "2023–2026"
    stack: ["Bash", "Fish", "Hyprland", "Neovim", "macOS", "CachyOS"]
    url: "https://github.com/harshdeepsinghin/dotfiles"
    before: "Every fresh install starts with the same scavenger hunt: package lists, shell configs, editor settings, window rules."
    after: "One repo that sets up macOS, CachyOS and Arch: fish, vim/Neovim, Ghostty, AeroSpace, Raycast and Hyprland/Wayland, plus scripts that install the packages."
    note: "macOS/scripts/setup.sh installs packages and links configs; CachyOS/00-pkgs-install.sh and 01-dotfiles-setup.sh rebuild the Arch side. The CrDroid_vayu scripts are kept as an archive."
seoTitle: "Projects: security and privacy tools"
---
