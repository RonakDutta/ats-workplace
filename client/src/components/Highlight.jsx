import React, { useMemo } from "react";

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Text with words marked, like a highlighter on paper. `marks` is a list of
 * `{ words, tone }`, so found and missing skills can have their own colour.
 */
export default function Highlight({ text, marks }) {
  const { pattern, tones } = useMemo(() => {
    const byWord = new Map(marks.flatMap(({ words, tone }) => words.map((word) => [word.toLowerCase(), tone])));
    if (byWord.size === 0) return { pattern: null, tones: byWord };
    const longestFirst = [...byWord.keys()].sort((a, b) => b.length - a.length).map(escape);
    return {
      pattern: new RegExp(`(?<![\\w.])(${longestFirst.join("|")})(?![\\w+#])`, "gi"),
      tones: byWord,
    };
  }, [marks]);

  if (!pattern) return text;
  // Splitting on a captured group puts every match at an odd position.
  return text.split(pattern).map((part, index) =>
    index % 2 ? (
      <mark key={index} className={tones.get(part.toLowerCase())}>
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
