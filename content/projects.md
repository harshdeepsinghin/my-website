---
title: "Projects"
eyebrow: "Pull request"
description: "Eight projects, each one a diff: the annoyance first, what shipped after."
aliases:
  - /work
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
    after: "A native macOS menu-bar app for the 20-20-20 rule: every 20 minutes, look 20 feet away for 20 seconds — and it holds the break during calls, recordings, presentations and full-screen video."
    note: "No third-party dependencies and no network calls; settings and stats stay on the machine. Universal build for Apple Silicon and Intel, with checksum-verified releases."

  - slug: "extension-audit"
    name: "ExtensionAudit"
    lang: "TypeScript"
    year: "2026"
    license: "MIT"
    stack: ["Next.js 16", "FastAPI", "Python 3.12+", "Static analysis"]
    url: "https://github.com/harshdeepsinghin/extension-audit"
    before: "You install a browser extension because it's useful — with no real idea what else it can read."
    after: "A self-hosted auditor that scans any Chrome extension by Web Store ID, CRX/ZIP or raw manifest, reads its permissions and shipped JavaScript, and gives a transparent 0–100 risk score."
    note: "Import an employee roster (CSV) and see who carries the riskiest extension footprint, with a recommended action per extension. Every scoring weight is written down."

  - slug: "moneyinfuture"
    name: "MoneyInFuture"
    lang: "Astro"
    year: "2026"
    stack: ["Astro", "JavaScript", "Cloudflare Workers", "D1", "KaTeX"]
    live: "https://moneyinfuture.com"
    before: "Most finance calculators bury the answer under ad trackers — and too many divide the annual rate by 12 when compounding monthly."
    after: "A static-first suite of 25 finance calculators — mutual funds, SWP, retirement, FIRE, goals, portfolio, loans and taxes — where inputs and CSV/JSON exports stay in the browser."
    note: "Compounds with the CAGR-equivalent monthly rate (1 + annualRate)^(1/12) − 1. Multi-currency (USD, GBP, EUR, INR), self-hosted KaTeX, no ad trackers, and optional feedback behind Cloudflare Turnstile and D1. Live at moneyinfuture.com."

  - slug: "backscroll"
    name: "BackScroll"
    lang: "TypeScript"
    year: "2026"
    license: "AGPL-3.0"
    stack: ["React", "Vite", "TypeScript", "Ollama"]
    url: "https://github.com/harshdeepsinghin/backscroll"
    before: "Instagram hands you a data export and calls it your data. Most tools only count what's in it."
    after: "BackScroll reads the export on your device and works out what the records mean — searches, creators, link domains and your own words — with every claim tagged Fact, Pattern or Inference and tied to its evidence."
    note: "No account; analysis stays on your device. Nothing leaves the tab unless you connect a model. Repairs Devanagari, Tamil, Arabic, CJK and Hinglish text, and can run model-free or with a hosted model or a local Ollama server."

  - slug: "queryjump"
    name: "QueryJump"
    lang: "JavaScript"
    year: "2026"
    license: "MIT"
    stack: ["Manifest V3", "Chrome", "Firefox", "Brave", "Edge"]
    url: "https://github.com/harshdeepsinghin/QueryJump"
    before: "Selecting a phrase and reaching for another tab just to search it is four extra moves too many."
    after: "Select text, press Alt + S, and search opens instantly — in the foreground or a background tab, with Google, DuckDuckGo or a custom URL."
    note: "Under 25 KB in total, with no dependencies and no build step. Keyboard-first with zero tracking, analytics or data collection."

  - slug: "sentriage"
    name: "SenTriage"
    lang: "Python"
    year: "2026"
    stack: ["Python", "Trivy", "Ollama", "NVD / OSV"]
    url: "https://github.com/harshdeepsinghin/SenTriage"
    before: "A vulnerability scanner dumps raw JSON and calls it a report."
    after: "SenTriage groups Trivy findings into one runnable remediation task per upgrade, enriches each task with live NVD and OSV intelligence, and renders a clean Markdown report."
    note: "Repository scores are deterministic — no LLM in the number — and safe fixes are severity-gated. Works with a local Ollama model or a hosted one."

  - slug: "dotfiles"
    name: "dotfiles"
    lang: "Shell"
    year: "2023–2026"
    stack: ["Bash", "Fish", "Hyprland", "Neovim", "macOS", "CachyOS"]
    url: "https://github.com/harshdeepsinghin/dotfiles"
    before: "Every fresh install starts with the same scavenger hunt: package lists, shell configs, editor settings, window rules."
    after: "One repo that sets up macOS, CachyOS and Arch — fish, iTerm, vim/Neovim, Zed, Ghostty, Hyprland/Wayland, plus bootstrap scripts for packages and dotfiles."
    note: "macOS/scripts/setup.sh installs packages and links configs; CachyOS/00-pkgs-install.sh and 01-dotfiles-setup.sh rebuild the Arch side. The CrDroid_vayu scripts are kept as an archive for reference."

  - slug: "ask-trust"
    name: "ASK Trust"
    lang: "TypeScript"
    year: "2025–2026"
    stack: ["Next.js", "TypeScript", "Tailwind"]
    live: "https://asktrust.in"
    url: "https://github.com/harshdeepsinghin/ASK-NGO-Website"
    before: "A community NGO's programmes, impact and ways to help were spread across documents and phone calls."
    after: "A public site for Ardas Samaj Kalyan (ASK Trust) in Dehradun — its programmes, impact numbers and ways to get involved, live at asktrust.in."
    note: "Built and shipped for a real organization. The repository dates from July 2025, and the site runs at asktrust.in today."
---
