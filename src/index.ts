export type MatchRange = Readonly<{start: number; end: number}>;
export type MatchOptions = Readonly<{mode?: "substring" | "exact"}>;
const breaks = /^[\p{White_Space}\u200c]+$/u;
const pieces = /[\p{White_Space}\u200c]+|[^\p{White_Space}\u200c]+/gu;
const segmenter = new Intl.Segmenter("fa", {granularity: "grapheme"});

function fold(input: string): string {
  return input.normalize("NFC").replace(/[يكى۰-۹٠-٩A-Z]/gu, ch => {
    if (ch === "ي" || ch === "ى") return "ی";
    if (ch === "ك") return "ک";
    const point = ch.charCodeAt(0);
    if (point >= 0x6f0) return String(point - 0x6f0);
    if (point >= 0x660) return String(point - 0x660);
    return ch.toLowerCase();
  });
}

function mapped(input: string): {value:string; offsets:MatchRange[]} {
  let value = "";
  const offsets: MatchRange[] = [];
  let pending: MatchRange | undefined;
  const append = (folded: string, range: MatchRange) => {
    value += folded;
    for (let i = 0; i < folded.length; i++) offsets.push(range);
  };
  for (const match of input.matchAll(pieces)) {
    const start = match.index!;
    const part = match[0];
    if (breaks.test(part)) {
      if (value) pending = {start, end:start + part.length};
      continue;
    }
    if (pending) append(" ", pending);
    pending = undefined;
    for (const {segment, index} of segmenter.segment(part))
      append(fold(segment), {start:start+index, end:start+index+segment.length});
  }
  return {value, offsets};
}

export function normalizeForSearch(text: string): string {
  return mapped(text).value;
}

/**
 * Returns sorted non-overlapping UTF-16 ranges for slicing the original string.
 * Only complete graphemes match, and folding never rewrites original display text.
 */
export function searchRanges(text: string, query: string, {mode = "substring"}:MatchOptions = {}): MatchRange[] {
  const needle = normalizeForSearch(query);
  if (!needle) return [];
  const {value, offsets} = mapped(text);
  if (mode === "exact" && value !== needle) return [];
  const ranges: MatchRange[] = [];
  let cursor = 0;
  while (cursor < value.length) {
    const index = value.indexOf(needle, cursor);
    if (index < 0) break;
    const next = index + needle.length;
    if (offsets[index - 1] === offsets[index] || offsets[next - 1] === offsets[next]) {
      cursor = index + 1;
      continue;
    }
    ranges.push({start:offsets[index].start, end:offsets[next-1].end});
    cursor = next;
  }
  return ranges;
}
