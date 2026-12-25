import type { Format, Status } from "./listings";

const namespace = "http://www.w3.org/2000/svg";
const viewBox = "0 0 36 44";
const outline = "M18 2C8.6 2 2 8.6 2 17c0 8.8 7.4 15.6 14.4 23.8a2.1 2.1 0 0 0 3.2 0C26.6 32.6 34 25.8 34 17 34 8.6 27.4 2 18 2Z";

const formats = {
  billboard: {
    color: "#f084aa",
    glyph: "M8 10h20v13h-6v4h3v2H11v-2h3v-4H8V10Zm3 3v7h14v-7H11Z",
  },
  straboard: {
    color: "#78d5de",
    glyph: "M12 7h12v19h-4v3h3v2H13v-2h3v-3h-4V7Zm3 3v13h6V10h-6Z",
  },
} satisfies Record<Format, { color: string; glyph: string }>;

const statusColors: Record<Status, string> = {
  available: "#d5e577",
  rented: "#e1ae78",
  unavailable: "#afb6af",
};

const outlineClass = "map-pin__outline";
const borderColor = "#1b1b1c";
const glyphColor = "#1e2021";
const statusDot = { cx: 28.5, cy: 29, r: 4, stroke: borderColor, strokeWidth: 2 };

export function MapPin({ type, status, width = 36, height = 44 }: {
  type: Format;
  status?: Status;
  width?: number;
  height?: number;
}) {
  const format = formats[type];

  return (
    <svg className="map-pin" width={width} height={height} viewBox={viewBox} aria-hidden="true" focusable="false">
      <path className={outlineClass} d={outline} fill={format.color} stroke={borderColor} strokeWidth="2" />
      <path d={format.glyph} fill={glyphColor} fillRule="evenodd" />
      {status && <circle {...statusDot} fill={statusColors[status]} />}
    </svg>
  );
}

function svgElement<Tag extends keyof SVGElementTagNameMap>(tag: Tag, attributes: Record<string, string | number>) {
  const element = document.createElementNS(namespace, tag);
  for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, String(value));
  return element;
}

export function createMapPinElement(type: Format, status: Status) {
  const format = formats[type];
  const icon = svgElement("svg", {
    class: "map-pin",
    width: 36,
    height: 44,
    viewBox,
    "aria-hidden": "true",
    focusable: "false",
  });

  icon.append(
    svgElement("path", { class: outlineClass, d: outline, fill: format.color, stroke: borderColor, "stroke-width": 2 }),
    svgElement("path", { d: format.glyph, fill: glyphColor, "fill-rule": "evenodd" }),
    svgElement("circle", {
      cx: statusDot.cx,
      cy: statusDot.cy,
      r: statusDot.r,
      fill: statusColors[status],
      stroke: statusDot.stroke,
      "stroke-width": statusDot.strokeWidth,
    }),
  );

  return icon;
}
