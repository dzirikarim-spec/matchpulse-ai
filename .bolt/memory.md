# Project memory

## Product intent & audience

- **MatchPulse AI — CV & Job Match Analyzer**: single-page tool that analyzes a CV against a target job description via Groq Cloud.
- Model: `openai/gpt-oss-120b`; hero badge says "Powered by GPT-OSS 120B".
- Audience: job seekers tailoring applications — quick match feedback, keyword gaps, rewritten bullets, interview prep.
- Core promise: **privacy-first, fully client-side** — no database, no persistence of user data.
- Core flow shipped: hero + privacy badge, CV/job inputs each with helper actions, results dashboard (animated match-score ring green/amber/red, matched-skill green badges, missing-keyword amber badges, 3 tailored bullets with 1-click Copy, 3 interview questions with answer tips), markdown/text report download, footer credit to **Karim Dziri**.
- **Input acquisition (recent)**: CV can come from paste, "Load Sample CV", or **real PDF upload**; job description can come from paste, sample, or **live remote jobs fetched from Remotive**.

## Brand personality & voice

- Sleek, modern, trustworthy; privacy and transparency are part of the brand.
- Copy is clear and confidence-building ("Zero data stored — runs in your browser", "Ready to go — no setup needed").
- Friendly fallback messaging (e.g., scanned-PDF with no extractable text prompts manual pasting instead of a hard error).

## Visual design & UX direction

- Dark/light mode toggle with remembered preference; both themes fully styled.
- Two-column side-by-side input layout; dashboard sections beneath. `TextArea` component supports extra action buttons rendered above the field.
- Color semantics: green = matched/strength, amber/red = missing/weak — used for badges and the score ring.
- Micro-interactions: animated circular score, one-click copy feedback, inline "Reading PDF..." spinner during extraction.
- Modals for the jobs browser: search bar, listing rows (title, company, location, preview), "Select Job" button, "Original" link out to Remotive.
- Icons via lucide-react (also used for logos per project convention).
- **Zero-setup key UX**: custom API key input hidden behind a small collapsible "Advanced: Custom API Key" link. If no default key exists, that section opens automatically so the app never dead-ends.

## Decisions, constraints & rationale

- Fully browser-based on purpose — adding a database would contradict the zero-storage promise.
- **PDF CV upload**: `pdfjs-dist` extracts text client-side into the CV box; library is **lazy-loaded only on first PDF upload** to keep initial bundle fast.
- **Real jobs browser**: "Find Real Jobs" button/modal fetches live listings from Remotive's free public API (loads popular jobs immediately, search filters live); "Select Job" populates the job box with title, company, and full description.
- **Default key flow**: app reads `import.meta.env.VITE_GROQ_API_KEY` and uses it automatically when the user leaves the key input blank; custom-key mode stays available behind the Advanced link, preserving session-remember and show/hide options.
- Groq API called directly from the client; no backend proxy.
- Report export implemented as clean markdown/text download.
- Stack constraints and conventions (JSX, Tailwind, lucide-react only, `@/` alias, no extra UI packages) are defined in `.bolt/prompt` and followed.

## Open questions & assumptions

- **Security tradeoff accepted**: a bundled `VITE_GROQ_API_KEY` is visible to determined visitors in a client-only app; rate-limit abuse risk if deployed publicly. May need a lightweight proxy or key rotation later.
- Confirm whether `VITE_GROQ_API_KEY` is actually configured in project environment settings; without it, the app falls back to manual key entry.
- Session persistence behavior for custom keys (sessionStorage vs. always ask) still unconfirmed.
- Remotive API reliability/coverage and whether its job descriptions parse well enough for quality analysis is unvalidated in real use.
- Sample CV/job content may need periodic refresh for realism.
- No rate-limit or error-retry UX beyond basic handling; may need polish if users hit Groq limits.
- `openai/gpt-oss-120b` output quality/latency vs. previous model still to be validated in real use.