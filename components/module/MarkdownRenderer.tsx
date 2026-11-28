import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";

/**
 * Merender inline formatting: **bold** dan *italic*
 */
function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-playmu-navy">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic text-playmu-navy/90">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

/**
 * Renderer Markdown bersih untuk materi PAI & Kemuhammadiyahan,
 * termasuk kotak sorotan "Hikmah Petualang" untuk blockquote (>).
 */
export function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const elements: ReactNode[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    // Heading 1
    if (line.startsWith("# ")) {
      elements.push(
        <h2
          key={i}
          className="mt-2 mb-3 text-xl font-extrabold text-playmu-navy sm:text-2xl"
        >
          {renderInline(line.slice(2))}
        </h2>
      );
      i++;
      continue;
    }

    // Heading 2
    if (line.startsWith("## ")) {
      elements.push(
        <h3
          key={i}
          className="mt-5 mb-2 text-lg font-extrabold text-playmu-navy sm:text-xl"
        >
          {renderInline(line.slice(3))}
        </h3>
      );
      i++;
      continue;
    }

    // Heading 3
    if (line.startsWith("### ")) {
      elements.push(
        <h4
          key={i}
          className="mt-5 mb-2 flex items-center gap-2 text-base font-extrabold text-playmu-sage-dark sm:text-lg"
        >
          <span className="inline-block h-2 w-2 rounded-full bg-playmu-gold-dark" />
          <span>{renderInline(line.slice(4))}</span>
        </h4>
      );
      i++;
      continue;
    }

    // Blockquote -> Kotak "Hikmah Petualang"
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <div
          key={`quote-${i}`}
          className="my-5 rounded-2xl border-2 border-playmu-gold/50 bg-gradient-to-br from-playmu-cream to-playmu-gold/10 p-4 sm:p-5 shadow-sm"
        >
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-playmu-gold-dark">
            <Sparkles className="h-4 w-4" />
            <span>Hikmah Petualang</span>
          </div>
          <blockquote className="text-sm font-medium leading-relaxed text-playmu-navy sm:text-base">
            {quoteLines.map((ql, idx) => (
              <p key={idx}>{renderInline(ql)}</p>
            ))}
          </blockquote>
        </div>
      );
      continue;
    }

    // Ordered List (1. ...)
    if (/^\d+\.\s+/.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      elements.push(
        <ol
          key={`ol-${i}`}
          className="my-3 ml-5 list-decimal space-y-2 text-sm leading-relaxed text-playmu-navy/90 sm:text-base"
        >
          {listItems.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Unordered List (* ... or - ...)
    if (/^[-*]\s+/.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      elements.push(
        <ul
          key={`ul-${i}`}
          className="my-3 ml-5 list-disc space-y-2 text-sm leading-relaxed text-playmu-navy/90 sm:text-base"
        >
          {listItems.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Paragraf biasa
    elements.push(
      <p
        key={i}
        className="my-3 text-sm leading-relaxed text-playmu-navy/90 sm:text-base"
      >
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-1">{elements}</div>;
}
