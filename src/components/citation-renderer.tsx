"use client";
import * as React from "react";

// Renders a markdown-lite answer with [1][2] citations turned into
// interactive pills. Supports headings, lists, bold/italic, inline code,
// and line breaks — enough for our demo answers without a heavy MD lib.

export function CitationText({
  text,
  lang,
  onCite,
}: {
  text: string;
  lang: "hi" | "en";
  onCite: (index: number) => void;
}) {
  const lines = text.split("\n");
  return (
    <div className={lang === "hi" ? "font-devanagari leading-relaxed space-y-2" : "leading-relaxed space-y-2"}>
      {lines.map((line, i) => renderLine(line, i, onCite))}
    </div>
  );
}

function renderLine(
  line: string,
  key: number,
  onCite: (i: number) => void
): React.ReactNode {
  if (line.trim() === "") return <div key={key} className="h-1" />;
  if (line.startsWith("### ")) {
    return (
      <h4 key={key} className="text-sm font-semibold mt-2">
        {renderInline(line.slice(4), onCite)}
      </h4>
    );
  }
  if (line.startsWith("## ")) {
    return (
      <h3 key={key} className="text-base font-semibold mt-3">
        {renderInline(line.slice(3), onCite)}
      </h3>
    );
  }
  if (line.startsWith("- ")) {
    return (
      <div key={key} className="flex gap-2">
        <span className="text-saffron-600 mt-1">•</span>
        <div className="flex-1">{renderInline(line.slice(2), onCite)}</div>
      </div>
    );
  }
  return <p key={key}>{renderInline(line, onCite)}</p>;
}

function renderInline(
  s: string,
  onCite: (i: number) => void
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|_[^_]+_|`[^`]+`|\[(\d+)\])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) nodes.push(s.slice(last, m.index));
    const token = m[0];
    if (token.startsWith("**")) {
      nodes.push(
        <strong key={k++} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("_")) {
      nodes.push(
        <em key={k++} className="italic text-muted-foreground">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("`")) {
      nodes.push(
        <code key={k++} className="rounded bg-muted px-1 py-0.5 text-[0.85em]">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const idx = Number(m[2]);
      nodes.push(
        <button
          key={k++}
          type="button"
          className="cite"
          onClick={() => onCite(idx - 1)}
          aria-label={`Citation ${idx}`}
        >
          {idx}
        </button>
      );
    }
    last = m.index + token.length;
  }
  if (last < s.length) nodes.push(s.slice(last));
  return nodes;
}
