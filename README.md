# Card Analyzer 5.8 (alpha)

## 5.8 release (2026-12-29)

The main audit now asks for attributable findings before scores. Each finding includes a short source excerpt, its impact and one scoring owner. Critical findings flag material failures in the promised experience in single audits, comparisons and exports. They carry no additional penalty or score cap, but the affected criterion must score below 6. Existing history keeps its original grades.

- **Overall = rubric quality × (0.8 + 0.1 × Slop cleanliness + 0.1 × context efficiency)**, with cleanliness and efficiency from 0 to 1. Since December 31 the 80/10/10 weights are shares of the rubric score, so clean writing cannot raise a weak card. Reports saved earlier keep their grades and formula label, and are not directly comparable. Within rubric quality the core/primary split remains 45/55, or 40/45/15 with a secondary specialist. General Slop covers independent execution faults remaining after criterion deductions. Persistent wording waste belongs exclusively to Context Slop.
- The shorter rubric separates extrapolation, recognizable perspective and context-sensitive choice. Protections against previous false positives are stated compactly in every audit prompt and also covered by calibration cases.
- Classifiers, audits and isolated diagnostics receive ordered JSON fields. An internal heading stays in its field. Wyvern Markdown creator notes can appear inside Character Metadata. Input identifiers now use the field-preserving representation, so they can differ from older identifiers for the same card.
- The main grade considers every opening. Separate diagnostics alone produce all-opening coverage when enabled on a multi-start card. The same runtime, example and lorebook guidance applies. Single-opening and zero-opening cards add no calls.
- New users start with Dating App Profile and Against-Type Shopping List selected for single audits, and nothing for comparisons. Existing selections persist. Input costs use the assembled request texts including instructions, schema, notes, selected extras and repeated contexts. Automatic slots are estimated as a standalone character or no secondary until resolved. Token counts use a character heuristic, exclude image bytes and provider overhead, and cannot guarantee billed cost.
- December 31 fixes (same 5.8): quotations match despite typographic differences, serialized extension text can be cited, paid repair is hidden when only card evidence can resolve the problem, and hybrid ownership names are unambiguous.
- The calibration generator includes 42 matched pairs across six specialist types and four hybrid pairs. The tests exercise structure and arithmetic using local data. Model behavior still needs live evaluation.

### Reviewing a 5.8 response

Each finding uses an active criterion key (qualify ambiguous ones with its module ID), `slop` or `contextSlop`. Include the original passage, functional harm and a boolean critical flag. Context Slop also requires a shorter equivalent or an empty string for deletion. Use an empty findings array when there are no deductions. Scores below six and nonzero indices need attributable support. A clean efficiency assessment has a 0–0% removable range.

The client checks excerpts against the corresponding card, rejects unsupported ownership and certain repeated deductions, and checks score and range consistency. It cannot establish whether an interpretation is correct or detect every paraphrased duplicate. Unsupported reports pause for local review. Keeping a partial report preserves valid material and withholds the overall grade if scoring evidence is invalid. JSON repair is manual and cannot supply missing judgments. Saved reports may include excerpts as part of the evidence.


## Custom model discovery

Choose **Custom OpenAI-compatible** in **Model & API settings**. Enter the provider’s API base URL (such as `https://host.example/v1`) and its key if required, then select **Fetch Models**. Search by name or ID and tap a result to fill in **Model ID**. You can still type an ID directly.

Each click requests `GET /models` under the supplied base URL. A pasted `/chat/completions` or `/models` URL also works. HTTPS is required except on localhost. The lookup sends the current key as a bearer token if present and never sends a card or starts an audit. Changing the API host clears the previous key. Only your selected ID is saved from the list.

Some providers omit the models endpoint or block browser requests through CORS. In those cases, enter the ID manually. A listed model still needs to support chat completions to run an audit.

## 5.7.5 release (2026-11-25)

- Optional OpenRouter Flex processing: enable in model settings to send `service_tier: "flex"` on all audit requests. Off by default and remembered locally. Flex permits a 15-minute client timeout per request (normal requests remain at five minutes). No automatic paid retry or app-side tier fallback. Actual tier is recorded if returned by OpenRouter; endpoint-specific Flex pricing is not estimated from standard catalog rates.

- OpenRouter favorites replace hard-coded recommended models. Star or unstar any active model, use the Favorites filter, and keep the same search, sort, prices and descriptions.
- Favorites persist locally in this browser, starting empty. Successful catalog refreshes remove deprecated endpoints (non-null expiration date) and delisted model IDs from the browser and saved favorites. Failed or empty catalog responses preserve preferences. The first opening per session refreshes the list; later openings refresh stale catalogs, or refresh manually at any time.
- Manual model IDs remain available; no silent replacement of the selected model. No scoring or rubric changes.

## 5.7 same-version selectable Design Considerations fix (2026-11-12)

- **Now a real Optional Extras checkbox:** Design Considerations can be enabled independently for a single card or either card in a comparison. No related prompt/schema is included when unselected.
- **No manufactured costs:** Selected analysis reports 0–3 evidence-backed implementation tensions, with [] and a visible "No evidenced implementation tensions found" result when none qualify. Personality, passivity and chosen premises do not count.
- **Unscored and isolated:** No changes to the 80/10/10 scoring weights or scored rubrics. The formerly automatic conditional main-report section has been removed. Public version remains 5.7; only the PWA private cache changes.

## 5.7 same-version Reaction Map fix (2026-11-12)

- **Emotional Registers:** Optional Reaction Map now illustrates a fresh, small trigger and the character's actual in-character response, instead of paraphrasing their profile, replaying biographical events, or explaining their tropes. **Comedy** specifically shows how they react to a joke or amusing incident, not why they're funny.
- **No public version bump:** The version remains 5.7. Only the private PWA cache revision changes to deliver the updated module; scoring and output shape are unchanged.

## 5.7 release (2026-11-12)

- **Personality is not a concession:** Deliberate passivity, low initiative, romance already in progress, genre and user-led pacing are neutral parts of the intended premise. No independent plot drive is required of a character.
- **Removed forced tradeoff findings:** New audit templates no longer request a `tradeoffs` array. A non-scoring `designConsiderations` array is permitted only for a specifically evidenced implementation tension between relevant runtime objectives, and is otherwise omitted. Historical tradeoffs are not displayed as 5.7 findings.
- **Neutral head-to-head framing:** Comparison scope differences describe factual premise distinctions, not supposed costs or lost alternative experiences.
- **No grade changes:** Existing four core criteria, six specialist rubrics, 80/10/10 weights and Context Slop logic remain intact. Version stamps and PWA shell cache have been updated to 5.7.


## 5.6 Context Slop update (2026-11-08)

- **November 9 calibration (same 5.6):** Context Slop now tests functional equivalence, distinguishing emotional progression, behavioral intent, motives, conflict and voice from mere shared topics. A shorter factual summary is not automatically equivalent; genuine redundancy still counts. Removable-percentage estimates must be supported beyond isolated examples. Weights and output fields are unchanged. Installed PWA private cache revision: `5.6:context-slop-2`.
- Context Slop measures avoidable wording in persistent runtime material: redundancy, obvious inferred conclusions and explanations that add no meaningful guidance. Preserve facts, nuance, voice, useful reinforcement and world rules. Length alone is not bloat; greetings, temporary examples and creator/auditor metadata are excluded.
- Each new audit includes a 0–100 Context Slop score (higher worse), an approximate removable-percentage range and, for nonzero scores, 1–2 located original → shorter examples. Charge this waste here only, not again under Inference, Craft or general Slop.
- **Overall = 80% rubric quality + 10% slop cleanliness + 10% context efficiency**, with each cleanliness/efficiency value `(100 − corresponding slop score) / 10`. The internal core/specialist split is unchanged. Missing or invalid Context Slop withholds the numeric overall grade.
- Single/comparison reports and exports include the new assessment; saved older reports retain their original score and are labeled legacy. At that release, the public version was 5.6 and the PWA cache used a 5.6 Context Slop revision.

## 5.6 release (2026-11-07)

- **Scenario/worldbuilding independence:** Scenario fields may carry shared laws, spell progression, encounter limits, and other rules governing the entire setting. A character need not know, use, or personally possess those abilities for the information to be relevant to NPCs, opponents, user decisions, or later roleplay. Character-focused rubrics no longer assume the scenario contains only personal behavior.
- **Evidence-based information economy:** Do not infer bloat or non-actionable lore from length, indirectly useful rules, or hypothetical token pressure. Explain real redundancy, contradiction, ambiguity, disproportionate context expense or concrete runtime interference before deducting under Inference. A detailed system may improve consistency.
- **Regression protection:** Added checks that shared and scenario-specific instructions survive single-card, comparison, and RPG/world classifications. No score weights, field IDs, output schemas or paid-call behavior changed.

## 5.5 release

- Slop evidence calibration (2026-11-04): Every positive slop score, even 1–9/100, now requires at least one concrete, located flaw, why it actually harms execution, and why its extent justifies the number. A glowing analysis with no named defect must return 0/100 rather than a token nonzero score. Deliberate effective style is not automatically slop. Scoring weights and output shape remain unchanged. Public version stays 5.5; PWA cache hotfix-10.

- OpenRouter reasoning effort (2026-11-04): A provider-only selector offers Model default, None, Minimal, Low, Medium, High, Extra high (xhigh) and Max. Default omits the reasoning parameter; explicit selections send `reasoning: { effort }` on every main, classification, diagnostic and opted-in repair request. The choice persists per provider, appears in run settings and request records, and is hidden for other API providers. When the cached OpenRouter catalog exposes supported efforts or mandatory reasoning, the UI warns about incompatible selections without pretending every model supports them. Higher effort may consume more output tokens and leave less budget for report text. Unsupported values can be ignored or rejected upstream. Public version remains 5.5; PWA cache hotfix-9.

- OOC / Analyzer Notes (2026-11-03): Optional, collapsible evaluator-side context. Explain misread design decisions or intended runtime assumptions without modifying the card. Unlike Creator's Notes Notes, these are instructions/context from the person requesting the audit, not a scored card field or an optional report section. Available in both single audits and head-to-head comparisons, including automatic classification and separately requested greeting checks. Card A/B labels scope comparison-specific notes. Claims are evaluated against actual evidence, not blindly accepted. Raw notes aren't stored in exported/saved reports; a boolean tracks whether they were supplied. Clear Input resets notes; reload discards them. Visible version stays 5.5; PWA cache hotfix-8.

- Report presentation refresh (2026-11-02): Optional extras no longer share a uniform prose/list card. Dating profiles render like bios, hypothetical demise and obituary sit in paired panels, music and shopping use indexed entries, reaction types have visual groupings, and every greeting has its own scorecard with register, rationale and a visual meter. Basic Markdown emphasis is safely rendered after escaping model content. Exports and evaluation contracts are unchanged. The sticky mobile font-size control is more compact. PWA cache hotfix-7; public version stays 5.5.

- Creator's Notes Notes (2026-11-02): Optional and non-scoring. Compares what the creator's notes say, suggest or leave out with the character as written, offering an independent evidence-based reflection rather than automatically summarizing or agreeing. Missing notes display Not applicable, not invented analysis. Available independently for each comparison card and included in exports when selected. Private PWA cache hotfix-6, public version stays 5.5.

- Expanded slop beyond stereotypical AI prose to evidenced failures of character integrity, motivation, agency and narrative coherence. Slop cleanliness contributes 10% of final quality, leaving 90% for the primary rubric. A high-slop character can still have genuine strengths.
- Main audit always receives the full card including all independent greetings, whether their report cards are combined or sent separately. Missing report-card results remain visible as incomplete.
- Manual output token limit: 16K single, 32K comparison initially, plus 250 tokens per greeting when a combined Per-Greeting Report Card is requested. Independent diagnostic requests use their own cap.
- Approximate input and maximum-output cost estimation for priced OpenRouter models, IndexedDB auto-saved history (reopen, pin, delete, JSON backup), structured editing, technical lint, and field diffs.
- Responsive tabbed head-to-head scores and full diagnostics, collapsible release log, offline-stable CSS and clearer warnings. See [CLAUDE.md](CLAUDE.md) for rationale before reversing a design decision.
- Same-version 5.5 rubric fix (2026-10-22): Example dialogue teaches temporary register rather than permanent characterization or canonical lore. Any hypothetical scenario is valid; essential recurring traits confined to examples receive a proportional Inference deduction, unlike incidental actions. Examples remain optional.
- Same-version 5.5 output recovery fix (2026-10-28): Try local JSON syntax repair, then validate the expected report, classification or greeting fields. Responses that still fail pause for adjacent **Review** and **Send off for repair?** buttons. Review/edit/validate is local; each repair click makes exactly one additional call using the captured provider/model/output ceiling. Repaired model output is displayed for review before applying. Missing findings stay visibly incomplete, with an explicit option to keep a partial report or skip a failed separate diagnostic. Cancel/Clear abort pending recovery. The original response stays downloadable in memory; repair calls appear in the run record without storing raw output or keys.
- Follow-up quote recovery fix (2026-10-28): Before general JSON repair, use an insertion-only pass for unescaped prose quotations, including comma-adjacent quotes and `{{user}}` macros. Quoted commas stay inside their original list entries. The pass requires the surrounding JSON structure to parse without adding fields, values, commas or closing brackets; report validation and user-controlled LLM repair remain unchanged. PWA cache revision is hotfix-4; public version stays 5.5.
- Text size control (2026-10-28): A sticky toolbar provides A− / A+, an 80–200% slider, the current percentage and Reset. Text sizes use root-relative units so the preference applies to reports, inputs, buttons and JSON review as well as ordinary body text. The setting saves on this device, works offline, and can change during an audit without altering its inputs or requests. Public version stays 5.5; PWA cache revision is hotfix-5.



**Version check:** The footer says `Runtime 5.7.5 loaded` only after that JavaScript build runs. Downloaded reports also include `App version: 5.7.5`. If the footer has an older version, use **Reload to update** when offered, or close all analyzer windows and reopen while online. Before the first installation, a normal browser refresh loads the new code. Asset URLs are version-tagged to avoid stale deployment files.

This is a fresh, static browser application with an independent modular grading system. It is not a migration or a rewrite in the existing repo. It uses no backend, no package installation and no build step. The small JSON repair dependency is vendored with its license for local and offline use.

## Changes in 5.5 (Grouped Markdown greetings)

- Fixed Wyvern Markdown exports using `Alternate Greetings` with nested `Greeting 1`, `Greeting 2`, etc. Those starts were previously attached to the first message instead of becoming independent grading entries. Importing and pasting now recognize the same set, including fenced greeting bodies and original alternate indices.
- Recognize `Main Prompt (Description Field)`, `Message Example`, and `Character Metadata` as separate fields; headers inside fenced card text remain inside that field.
- With Per-Greeting Report Card selected, the main request's expected output contains an explicit entry for every detected greeting. Leaving **Send greetings separately?** off still sends all greetings in one main request; no extra paid calls are introduced.
- Show the detected greeting count and requested grade count before Run, and graded-versus-expected coverage in reports. Missing model entries remain visible as incomplete coverage without automatic retries.
- Added a synthetic Wyvern-format fixture and end-to-end import/prompt/validation/export regressions covering combined mode, separate mode, comparisons, empty slots and fenced subheadings.

## Changes in 5.2.0 (Analyzer and rubric review)

- Structured card fields survive import, editing and prompt assembly. Imported text contains field markers so headings inside a greeting cannot become profile instructions. Greeting IDs retain their original extension slots even when earlier greetings are blank. Unmarked pasted Markdown remains supported, with a warning that its boundaries are inferred.
- Preserve intent tags, lorebook configuration, entry extensions, V3 metadata and group-only starts. Tags and creator notes remain distinct from runtime instructions.
- Import `.charx` ZIP archives with a root `card.json` and optional embedded raster icon. Supports stored/deflated entries and prefixed archives, with size and integrity checks. Encrypted, multi-disk and ZIP64 archives are rejected explicitly. Archive assets are read locally; remote asset URLs are not fetched.
- **Send greetings separately?** remains optional and defaults off. Zero/one greeting uses the main call even when checked. Before Run, a breakdown shows the main audit, classification and greeting request counts. Separate diagnostics start after the main response and share a concurrency limit of two across cards.
- **Cancel audit**, a five-minute request timeout, captured input/settings and run IDs prevent stale completions or further queued requests after cancellation. Clear cancels the current run. Client cancellation cannot guarantee a refund for work already accepted by a provider; there are no automatic paid retries.
- Missing criteria or empty rationales retain the valid findings but withhold the overall grade. Invalid portrait/optional output produces warnings without discarding valid main scores. Greeting IDs/coverage and song/shopping counts are checked; successful greeting entries survive other failures.
- HTML, Markdown and JSON preserve portrait matches/mismatches and partial-result warnings. Run records include input identity, time, provider, selected/resolved model, generation settings, request purposes and provider-reported usage, without API keys. DeepSeek latest resolves once per run; native OpenRouter aliases are pinned for later requests when the first response supplies a concrete model ID.
- Classification uses complete labeled fields instead of a silent 48,000-character prefix. Its scope is supplied to grading as revisable context.
- One shared grading contract serves combined and separate greeting reports. Removed contradictory transport instructions and narrowed the frontend-only deduction restriction. Consolidated duplicated policy while preserving the substantive trauma-causality and comedy-execution checks.
- Clarified information-economy ownership, criterion-specific high scores, non-romantic interpersonal scope, world/state inference and specialist ownership. Scoring weights remain unchanged; missing output never becomes zero or silently reweights a report.
- Expanded calibration to 24 pairs covering all six specialists, corrected lifecycle/padding assumptions, and added run-record templates. Local regressions cover request counts, cancellation, partial outputs, import equivalence, CharX and run snapshots. These checks do not establish live-model judging quality.

## Changes in 5.1.8 (Optional separate greeting requests)

- **Send greetings separately?** is a remembered checkbox under Optional extras, off by default, applying to single and comparison audits.
- Off: all supplied greetings and selected extras, including Per-Greeting Report Card, use one main audit request. Prompt rules still require treating greetings as independent starts, but they share model context.
- On: the main audit uses the first active start; separate diagnostic requests each receive only their own greeting, the shared profile and applicable Wyvern scenario override. Cards with multiple greetings add one request per greeting. Cards with zero or one greeting always stay in the main call, including any selected report card. This check applies independently to each comparison card.
- Auto classification still adds its own request per card when selected. Greeting report scores remain separate from the overall grade in both modes.

## Changes in 5.1.7 (Installable web app)

- Install Analyzer 5 as a standalone app from the **Install app** button or your browser's install/Add to Home screen menu. Its manifest identity and scope are separate from the original analyzer.
- Reused the original app icons, with Android and Apple home-screen metadata.
- A service worker caches only the public app shell so the interface opens offline after the first successful online setup. Model audits and model catalog refreshes still need internet access. API requests, keys, cards, and reports are never stored in the service-worker cache.
- Updates download in the background. A waiting update offers **Reload to update**; finish the audit and save needed input/reports first. An active audit blocks that button. Closing all analyzer windows also lets a waiting update activate. No automatic reload interrupts work.
- Caches are scoped to this project, and old analyzer/other GitHub Pages caches are left alone. Offline setup failure does not block online auditing.

### Maintaining offline releases

Bump `sw.js`'s `VERSION` alongside the runtime/cache URL version on every release. Keep its `SHELL` list synchronized with all browser modules and local assets. A test checks every versioned local module is precached. Do not add API endpoints, arbitrary requests, credentials, or report data to the shell cache.

## Changes in 5.1.5 (Optional extras restored)

- Restored all nine original options: Dating App Profile, Against-Type Shopping List, Top 5 Songs, Demise & Obituary, Psychoanalysis, Emotional Registers, The Boring Tuesday Test, Three Ways to Piss Them Off, and Per-Greeting Report Card.
- The collapsible **Optional extras** panel saves selections separately for single audits and each comparison card. Single audits initially enable dating/shopping, matching the original; comparisons start with none. Use Select all or Clear extras for the current mode.
- Only selected module instructions and output fields enter requests. Core scoring weights and specialist rubrics are unchanged. Interpretations are illustrative, not canon or scoring evidence. Per-greeting scores are isolated from the main audit and respect each greeting's own AU and frontend scenario override.
- Extras appear in HTML, Markdown, and JSON reports. Missing or malformed optional sections produce a visible warning while preserving a valid main audit. Unrequested model-generated extras are discarded.
- More extras use more output tokens; per-greeting reports scale with greeting count. No extra model call is required unless **Send greetings separately?** is enabled.

## Changes in 5.1.4 (Frontend-aware assessment)

- Rate cards in **their intended frontend**, including native Wyvern extensions and per-greeting scenario overrides. Similar greeting text does not imply identical active premises when an extension swaps the scenario.
- **Presume author-declared frontend features work**, including infoboards, fear meters, variables, counters, memory, depth prompts and lorebook triggers. Do not require standalone infoboard templates or UI markup in exported cards.
- **No speculative compatibility deductions or tradeoffs** about other frontends, token budgets, conditional lore activation, or missing external infrastructure. Evidence of real internal conflicting instructions or genuinely disabled required features can still be criticized.
- Importer labels Wyvern-native extensions as intended runtime context. Prompts name the intended frontend independently for A and B in comparisons.
- Strengthened 18 calibration pairs (two new frontend-specific comparisons). Updated offline tests and frontend-aware prompt rules, without changing numerical scoring weights, report schemas, or model provider API requests.

## Changes in 5.1.3 (JSON output diagnostics)

- Retained all valid Unicode, including Hindi/Devanagari and emojis. Non-Latin characters inside JSON strings do not require special handling.
- Replaced a generic 'invalid JSON' alert with separate diagnostics for seemingly incomplete answers and malformed JSON, including bounded parser detail.
- Detected both `finish_reason` and provider-specific `native_finish_reason` output truncation where available, including OpenRouter.
- Added a **Download raw model response** button on parse/validation failures. The text remains in the current browser session; the site does not upload it anywhere beyond the user's normal selected model request. Raw files may contain private card details.
- Bumped all runtime and cache tags to 5.1.3. This patch does not change character scoring or rubric rules.

## Changes in 5.1.2 (Independent Auditor Patch)

- Added explicit **ANTI-SYCOPHANCY & INDEPENDENCE** after role and scope. The evaluator must not agree with creator claims, manufacture praise or inflate grades, or soften valid criticism. Equally, it must not invent flaws or grade harshly for show.
- Reinforced auditor independence in the system instruction for both single-card and head-to-head audits. Card content remains untrusted.
- Explicitly exempted agreeable, submissive, deferential and people-pleasing **character personalities**, because independence governs the **evaluator**, not a character's disposition.
- Added anti-sycophancy regression coverage and bumped the runtime/cache tag to 5.1.2.

## Changes in 5.1.0 (Lean Revision)

- Revised the universal scoring rules to reward **consistency**, not artificial thematic overlap. A coherent, shallow character can earn 8+ cohesion; strong scores still require criterion-specific positive evidence.
- Explicitly protects abrasive, hostile, passive, quiet, compliant, and antagonistic temperaments from automatic deductions. Enforces one primary scoring home for each actual defect and keeps slop severity diagnostic only.
- Strengthened inference economy: models should infer ordinary grief, kindness, motives and situational reactions without mandated scripts. Retains legitimate behavioral prose, functional register, trauma/sexuality neutrality, the Archetype Swap Test, and comedy/drama execution standards.
- Shortened prompts and specialist modules while preserving all six rubric types, their stable criterion keys and the existing deterministic grading weights.
- Combined the old `evidence` and `effect` output fields into one concise `rationale` per criterion (`evidence -> likely runtime impact`). Legacy results using the two old fields can still be normalized for rendering.
- Dynamically removes instructions **and required JSON fields** for absent alternate greetings, example dialogue, creator notes, lorebooks and optional images. For comparisons, omits redundant per-card strengths/weaknesses arrays; per-card tradeoffs and specific criterion rationales remain.
- Preserved existing exported property names `profileGreetingCoverage`, `exampleDialogueAssessment`, `aAdvantages`, and `bAdvantages` to avoid unnecessary schema changes. Updated validator, HTML/Markdown renderer and exports for the new optional fields.
- Added explicit frontend-dependent lorebook treatment. Imports now label disabled entries, keyword/conditional entries and constant-requested entries, without treating constant as proof of guaranteed persistence.
- Expanded paired human-review calibration examples from five to twelve. Added updated offline regression tests for prompt pruning, score arithmetic, the new JSON schema, lorebook activation, safety escaping and cross-card comparisons.
- All browser asset cache-version stamps now identify 5.1.2.

**Optimization measurements (rough character counts, excluding transport/API overhead):** On matched synthetic cards, the prompt text was ~36.1% shorter for a simple single audit, ~38.6% shorter for a simple head-to-head comparison, and ~32.1% shorter for a comparison with alternate greetings and examples. This is **not** a measured token count or a verified model-output reduction; the proposed 42% / 35% targets remain goals, not claims. Live model calibration and provider-dependent output measurement have not been performed.

## Changes in 5.0.3

- Moved model/API settings to the top of the page in a collapsible panel. The selected provider/model stays visible when collapsed, and the open/closed preference is remembered.
- Restored the original analyzer's full OpenRouter browser: search, Recommended choices, provider filters, newest/context/name sorting, reverse order, prices per million tokens, context windows, vision badges and expandable descriptions.
- The public catalog refreshes on demand and uses a 24-hour local cache. A failed refresh preserves the saved catalog and manual model entry remains available. No API key is sent when browsing models.
- Recommended native latest aliases are passed to OpenRouter; the DeepSeek Pro latest selector resolves a standard release before an audit request, respecting its output ceiling and image support.

## Changes in 5.0.2

- Clarified scoring ownership: missing essential anchors belong under inference, operational failures under reliability, and arbitrary identity resets under character continuity. A repeated consequence does not justify another deduction.
- Profile-to-greeting checks now explicitly accept reasonable inference without requiring a permanent script for each joke, kindness, grief response or register change.
- Consolidated runtime/greeting guidance into one shared component. The standalone-character rubric is approximately 24% shorter by whitespace word count (2,101 → 1,589 words); weights, report fields and the character-integrity, trauma and comedy standards are preserved.
- Fixed base64 V3 PNG decoding, preferred valid V3 metadata over V2 regardless of chunk order, and prevented empty metadata from hanging imports. Legacy raw JSON remains supported; malformed metadata is rejected or skipped in favor of a valid chunk.
- Added five paired [behavioral calibration cases](calibration/README.md), with offline generation of importable cards and production prompts. These are examples for human/model evaluation, not evidence of live-model calibration.

## What works

- Single-card audit and head-to-head comparison (including an original vs remake context).
- Automatic AI classification or explicit user selection of **primary and optional secondary** rubrics.
- Small universal foundation and **six** specialist rubrics: standalone character, character-driven scenario, scenario-driven character, RPG/world, companion/support/service, and ensemble.
- One consistent rubric used across comparison and single-card evaluation.
- **First greeting synergy** plus conditional profile-to-all-greetings support when multiple independent openings exist. Per-Greeting Report Card is an optional diagnostic; its scores never enter the overall grade.
- Separate 0-100 slop severity index (higher means worse).
- Evidence-first score anchors; unusual, shocking or highly scripted behavior does not earn a high score merely for being memorable or obedient.
- Deterministically computed overall quality: core 45% + primary 55%, or core 40% + primary 45% + secondary 15%. These weights are **provisional**, not empirically calibrated.
- Imports JSON character cards (including V3 data), Markdown, text, PNG cards containing supported embedded metadata, and CharX archives. Imported portraits are available for image comparison.
- Optional portrait match in single-card mode.
- BYOK Gemini, OpenAI, OpenRouter, DeepSeek, or custom OpenAI-compatible endpoint.
- Exports JSON and Markdown reports.
- No model API proxy. Keys and requests go directly from your browser to your selected API provider.

## Running it

Open index.html through an HTTP server (ES module imports will not work reliably with file://).

Node 20.12+:

    npx serve .

Or Python:

    python -m http.server 8080

Then visit http://localhost:8080, enter an API key, choose a model ID, paste/import a card, and audit. No dependency installation is needed for the app itself. Model calls require an API key, internet or an accessible custom endpoint, and a provider that permits browser CORS.

For GitHub Pages, enable Pages with **GitHub Actions** as its source under Settings → Pages. The workflow publishes the static repository. Pages availability may also depend on account settings.

## Source structure

- src/rubrics/core.js: universal quality/grade discipline.
- src/findings.js checks attribution, ownership and evidence consistency.
- src/requests.js assembles shared text for requests and cost estimation.
- src/rubrics/specialists.js: one source of truth for specialist scoring modules.
- src/rubrics/components.js: first greeting synergy, alternative-start coverage, visual and comparison policies.
- src/rubrics/assemble.js: builds only the relevant prompt and expected output schema.
- src/immersion-modules.js: optional module catalog, prompt fragments, validation and export content.
- src/immersion-panel.js: saved single/per-card selection controls.
- src/classifier.js: model-based bot type classification.
- src/providers.js: direct BYOK model calls.
- src/evaluator.js: parsing, partial-result validation, diagnostic scheduling, and deterministic aggregation.
- src/card-context.js: structured fields, stable greeting IDs and marked text round-trips.
- src/charx.js: bounded local ZIP extraction.
- src/rubrics/greetings.js: shared greeting assessment and score anchors.
- src/importer.js: card extraction from supported formats.
- src/report.js: escaped HTML report and downloads.
- src/app.js: browser UI orchestration.

## Known alpha limitations

- Runtime simulation of regex-based lorebook activation, group-chat orchestration and custom stress-test modules are not yet implemented. Model discovery is available for OpenRouter and custom OpenAI-compatible endpoints.
- The application **does not simulate actual LLM roleplay**. Reviews are inference-based and can still be mistaken.
- Scores are not calibrated across many human-rated bot examples yet. Different models will disagree.
- AI classification consumes an additional request per card. Set primary and secondary manually to skip it.
- Comparison uses one larger model response and may require a larger output token limit or capable model.
- Portability across all model families and local-server CORS has not been verified.
- Browser-local API key persistence is opt-in and is unsuitable on a shared/untrusted device.
- There are no live API regression tests because these would cost tokens and require private keys.
- This project is alpha; feature completeness and provider compatibility are not guaranteed.

## Development

    npm run check
    npm test

The tests exercise assembly, score contracts, cancellation, UI run state, provider requests and PNG/CharX imports without requiring provider keys. Run them on Node 20.12+.

    npm run calibration

This writes paired cards and single/AB/BA production prompts to the ignored `calibration-output/` directory without contacting a provider. See [calibration instructions](calibration/README.md) for human review expectations and recording model results. Expected judgments are never included in generated model prompts.

## Rubric principles

1. Characterization should enable *inference*, not script every emotion.
2. A character-specific preference does not require a psychological rationale.
3. Treat scope and user-freedom promises precisely, not as demands for universal portability.
4. Static anatomy is continuity metadata; sexuality/genre are not defects.
5. Quiet, cooperative or dependent character behavior can be excellent.
6. No irrelevant categories can be "high scored" as a workaround; modules are omitted if not applicable.
7. Use textual first greeting synergy and profile support for all independent greetings; visual continuity and explicitly selected per-greeting report cards have separate optional scores that never enter overall quality.
8. Every actual deduction requires attributable evidence and a consequence.
9. Creator notes and tags describe intent; only one selected greeting initializes a chat. Example dialogue is temporary register conditioning, not persistent canon; unique essential recurring traits in examples can weaken durable Inference. Lorebook activation follows provided frontend settings, including enabled constant entries.
10. Credit voice and behavior that are reasonably implied by the profile. Only genuinely unsupported central characterization requires an additional anchor; illustrative lines and ordinary reactions do not.
11. Give each defect one primary scoring home. A separate deduction requires a separately evidenced failure, not a renamed consequence.

