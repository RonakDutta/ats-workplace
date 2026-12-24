const BULLET = /^[-*•·–]\s*/;

function isHeading(line) {
  if (line.endsWith(":")) return true;
  return line.split(/\s+/).length <= 5 && !/[.,;!?]$/.test(line);
}

/** Turns pasted text into headings, paragraphs and lists, so it reads like a document. */
export function parseDescription(text) {
  const blocks = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;

    if (BULLET.test(line)) {
      const item = line.replace(BULLET, "");
      const last = blocks.at(-1);
      if (last?.type === "list") last.items.push(item);
      else blocks.push({ type: "list", items: [item] });
    } else if (isHeading(line)) {
      blocks.push({ type: "heading", text: line.replace(/:$/, "") });
    } else {
      blocks.push({ type: "paragraph", text: line });
    }
  }
  return blocks;
}
