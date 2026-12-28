---
title: "Projects"
eyebrow: "Pull request"
description: "Eight public repositories, each one a diff: the annoyance first, what shipped after."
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

  - slug: "plan1"
    name: "plan1"
    lang: "TypeScript"
    year: "2026"
    license: "MIT"
    stack: ["Next.js 16", "Supabase", "Google Gemini", "Tailwind"]
    live: "https://plan1-zeta.vercel.app"
    url: "https://github.com/harshdeepsinghin/plan1"
    before: "Events get planned across scattered chats, spreadsheets and vendor reminders."
    after: "plan1 keeps theme, budget, guests, vendors, tasks and timeline in one place. Gemini drafts a starting point; you edit it."
    note: "Built for Hack2Skill Challenge 5 with Next.js 16, Supabase Postgres and Google Gemini. The demo is live on Vercel."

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

  - slug: "linuxwale"
    name: "LinuxWale"
    lang: "TypeScript"
    year: "2025"
    stack: ["Next.js 15", "React 19", "TypeScript", "Tailwind"]
    url: "https://github.com/harshdeepsinghin/LinuxWaleWebsite"
    before: "A Linux community needs a home, and “Why windows, when we have doors?” deserves more than a link dump."
    after: "A community site for LinuxWale with Home, About, Services and Contact pages, an animated terminal welcome and a font-switching title — built on Next.js 15 and React 19."
    note: "Built for the LinuxWale community. The source is the artifact here — no deployed URL is listed on the repo."
---
