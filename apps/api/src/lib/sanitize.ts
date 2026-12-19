import sanitizeHtml from "sanitize-html";

const SVG_TAGS = ["figure", "svg", "g", "path", "circle", "rect", "line", "text", "polygon", "polyline", "ellipse"];
const SVG_ATTRS = [
  "viewBox",
  "viewbox",
  "xmlns",
  "role",
  "aria-label",
  "aria-hidden",
  "width",
  "height",
  "fill",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-dasharray",
  "font-family",
  "font-size",
  "text-anchor",
  "dominant-baseline",
  "transform",
  "d",
  "x",
  "y",
  "x1",
  "y1",
  "x2",
  "y2",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "points",
];
const figureAttr = Object.fromEntries(SVG_TAGS.map((tag) => [tag, SVG_ATTRS]));

const POLICY: sanitizeHtml.IOptions = {
  allowedTags: [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "sup",
    "sub",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
    "ul",
    "ol",
    "li",
    "span",
    "div",
    "h4",
    ...SVG_TAGS,
  ],
  allowedAttributes: { "*": ["class", "colspan", "rowspan"], ...figureAttr },
  allowedSchemes: [],
  disallowedTagsMode: "discard",
};

export function sanitizeRich(html: string | null | undefined): string | null {
  if (!html) return null;
  const clean = sanitizeHtml(html, POLICY).trim();
  return clean.length ? clean : null;
}

export function stripTags(html: string | null | undefined): string {
  if (!html) return "";
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();
}
