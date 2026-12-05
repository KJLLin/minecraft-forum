import { useMemo } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";

marked.setOptions({ gfm: true, breaks: true });

DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A") {
    const href = node.getAttribute("href") ?? "";
    if (/^https?:/i.test(href)) {
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener noreferrer nofollow");
    } else {
      node.removeAttribute("href");
    }
  }
  if (node.tagName === "IMG") {
    const src = node.getAttribute("src") ?? "";
    if (!/^https?:/i.test(src)) node.remove();
  }
});

const ALLOWED = [
  "p", "br", "b", "strong", "i", "em", "u", "s", "del", "code", "pre", "blockquote",
  "ul", "ol", "li", "a", "h1", "h2", "h3", "h4", "hr", "img", "table", "thead", "tbody",
  "tr", "th", "td", "span",
];

export function Markdown({ text, className }: { text: string; className?: string }) {
  const html = useMemo(() => {
    const raw = marked.parse(text ?? "", { async: false }) as string;
    return DOMPurify.sanitize(raw, { ALLOWED_TAGS: ALLOWED, ALLOWED_ATTR: ["href", "src", "alt", "title"] });
  }, [text]);
  return <div className={`md ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function plain(text: string) {
  return text.replace(/[#>*_`~]/g, "").replace(/\[(.*?)\]\(.*?\)/g, "$1");
}
