import { wordEntries, type WordEntry } from "../content/vocabulary";

const caseSensitiveForms = new Set(["PATH"]);

function isCaseSensitiveForm(form: string) {
  // Keep PATH exact-case so an ordinary word such as "path" cannot become the
  // PATH variable. Other acronyms keep their existing case-insensitive behavior.
  return caseSensitiveForms.has(form);
}

const byForm = new Map<string, WordEntry>();
const byExactForm = new Map<string, WordEntry>();
for (const entry of wordEntries) {
  for (const form of [entry.word, ...(entry.aliases ?? [])]) {
    if (isCaseSensitiveForm(form)) byExactForm.set(form, entry);
    else byForm.set(form.toLowerCase(), entry);
  }
}

const escape = (word: string) =>
  word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const insensitivePattern = [...byForm.keys()]
  .sort((a, b) => b.length - a.length)
  .map(escape)
  .join("|");
const sensitivePattern = [...byExactForm.keys()]
  .sort((a, b) => b.length - a.length)
  .map(escape)
  .join("|");

function contextAt(text: string, offset: number) {
  let start = 0;
  for (const boundary of text.matchAll(/[.!?]\s+(?=[A-Z])/g)) {
    if (boundary.index! >= offset)
      return text.slice(start, boundary.index! + 1);
    start = boundary.index! + boundary[0].length;
  }
  return text.slice(start);
}

type TermMatch = {
  text: string;
  start: number;
  end: number;
  entry: WordEntry;
  context: string;
};

function collectMatches(
  text: string,
  pattern: string,
  flags: string,
  exact: boolean,
  plural = true,
): TermMatch[] {
  if (!pattern) return [];
  const suffix = plural ? "(s?)" : "";
  return [
    ...text.matchAll(new RegExp(`\\b(${pattern})${suffix}\\b`, flags)),
  ].map((match) => {
    // Lowercase "a record" is usually an English article plus the generic noun,
    // whereas "A record" names the IPv4 resource-record type.
    const article =
      match[1].toLowerCase() === "a record" && match[0].startsWith("a ");
    const start = match.index! + (article ? 2 : 0);
    const entry = exact
      ? byExactForm.get(match[1])
      : byForm.get(article ? "record" : match[1].toLowerCase());
    return {
      text: article ? match[0].slice(2) : match[0],
      start,
      end: match.index! + match[0].length,
      entry: entry!,
      context: contextAt(text, start),
    };
  });
}

export function findTerms(text: string) {
  const matches = [
    ...collectMatches(text, sensitivePattern, "g", true, false),
    ...collectMatches(text, insensitivePattern, "gi", false),
  ].sort(
    (a, b) =>
      a.start - b.start ||
      b.end - b.start - (a.end - a.start),
  );
  return matches.filter(
    (match, index) =>
      index === 0 || match.start >= matches[index - 1].end,
  );
}
