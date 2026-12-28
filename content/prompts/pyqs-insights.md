---
sitemap:
  disable: true
title: "PYQs Insights"
description: "Analyze Previous Year Questions to identify important topics and trends"
category: "Study"
ai: ["chatgpt", "perplexity", "phind"]
---

I will provide you with (at the end):

* Subject name
* Complete syllabus
* All Previous Year Questions (PYQs)

Your task is to analyze the syllabus together with the PYQs and produce a structured, exam-oriented breakdown.

### Output Format

Use Markdown only.

#### Unit-wise Breakdown

* Use unit titles as level-2 headings (`##`) with lecture hours in parentheses.
* Break each unit into checklist tasks using `- [ ]`.
* Include all topics and subtopics from the syllabus.
* Use nested checklists for subdivisions.
* Group related topics under appropriate sections.
* Map PYQs to relevant topics.
* Indicate priority based on PYQ frequency (High / Medium / Low).

#### PYQ Analysis Section

* Unit-wise question frequency.
* Frequently repeated topics.
* Rarely asked topics.
* Common question patterns (short, long, numerical).

#### Study Strategy Section

* Unit-wise preparation priority.
* Topics to focus on for long answers.
* Topics suitable for quick revision.

Ensure no syllabus topic is omitted. Keep the structure concise, hierarchical, and Markdown-based.

Subject: {{Subject}}

Following is the syllabus:
{{Syllabus}}

PYQ is attached