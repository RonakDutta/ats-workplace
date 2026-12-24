import React, { useMemo } from "react";

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Text with the given words marked, like a highlighter on paper. */
export default function Highlight({ text, words }) {
  const pattern = useMemo(() => {
    if (words.length === 0) return null;
    const longestFirst = [...words].sort((a, b) => b.length - a.length).map(escape);
    return new RegExp(`(?<![\\w.])(${longestFirst.join("|")})(?![\\w+#])`, "gi");
  }, [words]);

  if (!pattern) return text;
  // Splitting on a captured group puts every match at an odd position.
  return text.split(pattern).map((part, index) => (index % 2 ? <mark key={index}>{part}</mark> : part));
}
