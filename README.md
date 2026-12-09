# Persian Search Match
موتور کوچک TypeScript برای جست‌وجوی فارسی با بازگرداندن محدوده‌های هایلایت در متن دست‌نخورده.

## Offline demo
Open the provided `persian-search-match.html` in a recent browser. It contains the compiled React app with nine fictional student records. No runtime server, storage, CDN, or network connection is used.

Examples:
- `علي` matches `علی` and `علیزاده`.
- `دانش آموز` matches and highlights the original `دانش‌آموز`. `دانشآموز` (without a boundary) does not match.
- `۰۰۲۱۸` and `٠٠٢١٨` match exact ID `00218`; `218` does not.
- Original values are rendered as React text and never inserted as markup.

## Build and verify
Use Node.js 24+:
```sh
npm ci
npm run build
npm run typecheck
npm test
npx playwright-core install chromium --only-shell
npm run test:browser
```
For an existing Chromium executable, set `CHROMIUM_PATH` instead. Linux systems may require browser runtime libraries.

## API
```ts
import {normalizeForSearch, searchRanges} from "./dist/lib/index.js";
const input = "نام: علي";
const matches = searchRanges(input, "علی");
console.log(matches.map(({start,end}) => input.slice(start,end))); // ["علي"]
normalizeForSearch("دانش‌آموز ۰۷"); // "دانش آموز 07"
searchRanges("00218", "۲۱۸", {mode:"exact"}); // []
```
Offsets are UTF-16 start-inclusive/end-exclusive, sorted, and non-overlapping for JavaScript slicing. The library uses `Intl.Segmenter` to avoid partial combining characters, surrogate pairs, or emoji sequences. It treats a run of whitespace and U+200C as a single existing boundary. It folds Persian/Arabic Indic digits, Arabic Yeh/Kaf variants, ASCII uppercase, and equivalent Unicode NFC forms. It doesn't remove punctuation or diacritics, create missing word boundaries, match across different columns, infer fuzzy spellings, or strip leading zeros. No full-text indexing is attempted. Local prototype: not published to npm or deployed.
