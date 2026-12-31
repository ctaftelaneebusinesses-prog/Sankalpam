# Translation guide
Source: `src/locales/en/<ns>.ts`. Target: `src/locales/<lang>/<ns>.ts` with the identical shape (same keys, same array lengths and order), `export default { ... }`, UTF-8.
- Translate meaning, not words. Warm, respectful, natural language that a family, teacher or village volunteer understands; not stiff textbook or heavily Sanskritised/classical wording. Address the reader with the polite form.
- Mental health: respectful, stigma-free. Never use words meaning "mad", "insane" or "mental patient". Prefer the everyday equivalents of "mental wellbeing" and "emotional difficulty".
- Keep unchanged: numbers, dates, phone, email, URLs, `to`, `slug`, ids, option values and any other non-visible value, registration numbers, PAN, "12A & 80G", "CSR", "ESG", "SDG", "NIMHANS", "TISS", "RCI", degree abbreviations. Use Western digits.
- Transliterate into the script: Sankalpam, Manodaya, Manoshiksha, Manoraksha, Samagra, people's names, place names.
- Common English loanwords people really use (donate button, volunteer, online, email, workshop) may be transliterated when that is more natural.
- Never strengthen a claim: targets stay targets, "in process" stays in process.
- Menu labels, buttons and headings: short. No letter-by-letter calques, no English left behind except the items above.
- Keep terms consistent across namespaces: write your choices in `src/locales/<lang>/GLOSSARY.md` and reuse them.
Check with `npx tsc --noEmit` and by comparing key shapes with the English file.
