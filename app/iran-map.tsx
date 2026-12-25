"use client";

import { useId, useRef, useState } from "react";
import type { PointerEvent } from "react";
import type { ReviewStatus } from "./api-client";
import { iranOutline, neighboringLand, provinceLines } from "./iran-geography";
import type { Listing } from "./listings";
import { MapPin } from "./map-pin";
import "./iran-map.css";

export type MapLocation = Pick<Listing, "id" | "city" | "title" | "lat" | "lng" | "status" | "type"> & {
  review?: { status: ReviewStatus; label: string };
};

type IranMapProps = {
  locations: readonly MapLocation[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
};

type Point = { x: number; y: number };

const center = { x: 410, y: 210 };
const initialView = { zoom: 1, x: 0, y: 0 };
const maxZoom = 3.4;

const statusLabels = {
  available: "آمادهٔ اجاره",
  rented: "اجاره داده شده",
  unavailable: "خارج از اجاره",
};

const placeLabels = [
  { title: "دریای خزر", lat: 38.9, lng: 51.1, kind: "water" },
  { title: "خلیج فارس", lat: 26.45, lng: 51.8, kind: "water" },
  { title: "دریای عمان", lat: 24.9, lng: 59.8, kind: "water" },
  { title: "عراق", lat: 33.3, lng: 42, kind: "land" },
  { title: "ترکمنستان", lat: 39.5, lng: 60.5, kind: "land" },
  { title: "افغانستان", lat: 33.9, lng: 64.8, kind: "land" },
  { title: "پاکستان", lat: 27.1, lng: 66.3, kind: "land" },
  { title: "ترکیه", lat: 39.95, lng: 40.1, kind: "land" },
  { title: "عربستان", lat: 25.9, lng: 46.5, kind: "land" },
];

const cityLabels = [
  { title: "تهران", lat: 35.69, lng: 51.39, dx: 16, dy: -12 },
  { title: "تبریز", lat: 38.08, lng: 46.29, dx: -13, dy: -11 },
  { title: "مشهد", lat: 36.3, lng: 59.6, dx: 17, dy: -11 },
  { title: "اصفهان", lat: 32.65, lng: 51.67, dx: 18, dy: -10 },
  { title: "شیراز", lat: 29.59, lng: 52.58, dx: -16, dy: 17 },
  { title: "اهواز", lat: 31.32, lng: 48.67, dx: -15, dy: 18 },
  { title: "بندرعباس", lat: 27.19, lng: 56.28, dx: 17, dy: -5 },
  { title: "کرمان", lat: 30.28, lng: 57.08, dx: 16, dy: -11 },
  { title: "رشت", lat: 37.27, lng: 49.58, dx: -13, dy: -10 },
];

function project(lat: number, lng: number): Point {
  return {
    x: center.x + (lng - 54.25) * 23,
    y: center.y - (lat - 32.8) * 23.5,
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function keepInBounds(view: typeof initialView) {
  const horizontal = 36 + (view.zoom - 1) * 245;
  const vertical = 23 + (view.zoom - 1) * 160;
  return {
    zoom: view.zoom,
    x: clamp(view.x, -horizontal, horizontal),
    y: clamp(view.y, -vertical, vertical),
  };
}

function markerPoints(locations: readonly MapLocation[], zoom: number) {
  const markers = locations.map((location) => ({
    ...location,
    ...project(location.lat, location.lng),
    offset: { x: 0, y: 0 },
  }));
  const separated = new Set<string>();

  for (const marker of markers) {
    if (separated.has(marker.id)) continue;

    const nearby = markers.filter(
      (candidate) =>
        !separated.has(candidate.id) &&
        Math.hypot(candidate.x - marker.x, candidate.y - marker.y) * zoom < 30,
    );

    if (nearby.length < 2) continue;
    const spread = nearby.length > 4 ? 29 : 22;
    nearby.forEach((neighbor, index) => {
      const angle = (index / nearby.length) * Math.PI * 2 - Math.PI / 2;
      neighbor.offset = { x: Math.cos(angle) * spread, y: Math.sin(angle) * spread };
      separated.add(neighbor.id);
    });
  }

  return markers;
}

function MapControlIcon({ name }: { name: "plus" | "minus" | "reset" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      {name === "plus" && <path d="M12 5v14M5 12h14" strokeLinecap="round" />}
      {name === "minus" && <path d="M5 12h14" strokeLinecap="round" />}
      {name === "reset" && (
        <>
          <circle cx="12" cy="12" r="6.3" />
          <circle cx="12" cy="12" r="1.5" />
          <path d="M12 2.8v3M12 18.2v3M2.8 12h3m12.4 0h3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export default function IranMap({ locations, selectedId, onSelect }: IranMapProps) {
  const clipId = useId();
  const grainId = useId();
  const [view, setView] = useState(initialView);
  const [dragging, setDragging] = useState(false);
  const moveStart = useRef<{ pointerId: number; start: Point; origin: Point } | null>(null);

  function toViewport({ x, y }: Point): Point {
    return {
      x: (x - center.x) * view.zoom + center.x + view.x,
      y: (y - center.y) * view.zoom + center.y + view.y,
    };
  }

  function pointerPoint(event: PointerEvent<SVGSVGElement>): Point {
    const svg = event.currentTarget;
    const matrix = svg.getScreenCTM();
    const clientPoint = new DOMPoint(event.clientX, event.clientY);
    return matrix ? clientPoint.matrixTransform(matrix.inverse()) : clientPoint;
  }

  function startMove(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    moveStart.current = {
      pointerId: event.pointerId,
      start: pointerPoint(event),
      origin: { x: view.x, y: view.y },
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    const start = moveStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const point = pointerPoint(event);
    setView((current) =>
      keepInBounds({
        zoom: current.zoom,
        x: start.origin.x + point.x - start.start.x,
        y: start.origin.y + point.y - start.start.y,
      }),
    );
  }

  function endMove() {
    moveStart.current = null;
    setDragging(false);
  }

  function changeZoom(multiplier: number) {
    setView((current) => {
      const zoom = clamp(current.zoom * multiplier, initialView.zoom, maxZoom);
      const ratio = zoom / current.zoom;
      return keepInBounds({ zoom, x: current.x * ratio, y: current.y * ratio });
    });
  }

  const markers = markerPoints(locations, view.zoom).sort(
    (first, second) => Number(first.id === selectedId) - Number(second.id === selectedId),
  );

  return (
    <div className="iran-map" role="region" aria-label="نقشهٔ موقعیت سازه‌های تبلیغاتی ایران">
      <svg
        className="iran-map__canvas"
        data-dragging={dragging}
        viewBox="0 0 820 420"
        preserveAspectRatio="xMidYMid slice"
        onPointerDown={startMove}
        onPointerMove={move}
        onPointerUp={endMove}
        onPointerCancel={endMove}
        onLostPointerCapture={endMove}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={iranOutline} />
          </clipPath>
          <pattern id={grainId} width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r=".45" fill="#77866a" opacity=".34" />
          </pattern>
        </defs>

        <rect width="820" height="420" className="iran-map__water" />

        <g
          transform={
            "translate(" + (center.x + view.x) + " " + (center.y + view.y) + ") scale(" +
            view.zoom + ") translate(" + -center.x + " " + -center.y + ")"
          }
          aria-hidden="true"
        >
          {neighboringLand.map(({ code, path }) => (
            <path className="iran-map__neighbor" fillRule="evenodd" d={path} key={code} />
          ))}
          <path className="iran-map__country" d={iranOutline} fillRule="evenodd" />
          <path d={iranOutline} fill={"url(#" + grainId + ")"} opacity=".55" />
          <path
            className="iran-map__provinces"
            d={provinceLines}
            clipPath={"url(#" + clipId + ")"}
          />
        </g>

        <g className="iran-map__labels" aria-hidden="true">
          {placeLabels.map(({ title, lat, lng, kind }) => {
            const point = toViewport(project(lat, lng));
            return (
              <text className={"iran-map__label--" + kind} key={title} x={point.x} y={point.y}>
                {title}
              </text>
            );
          })}
          {cityLabels.map(({ title, lat, lng, dx, dy }) => {
            const point = toViewport(project(lat, lng));
            return (
              <g key={title}>
                <circle cx={point.x} cy={point.y} r="1.6" className="iran-map__city-point" />
                <text className="iran-map__label--city" x={point.x + dx} y={point.y + dy} style={{ textAnchor: dx < 0 ? "end" : "start" }}>
                  {title}
                </text>
              </g>
            );
          })}
        </g>

        {markers.map((marker) => {
          const point = toViewport(marker);
          const isSelected = selectedId === marker.id;
          const name = [marker.title, marker.city, statusLabels[marker.status], marker.review?.label].filter(Boolean).join("، ");

          return (
            <g
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={name}
              key={marker.id}
              className="iran-map__marker"
              data-format={marker.type}
              data-status={marker.status}
              data-review={marker.review?.status}
              data-selected={isSelected}
              transform={"translate(" + (point.x + marker.offset.x) + " " + (point.y + marker.offset.y) + ")"}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => onSelect(marker.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(marker.id);
                }
              }}
            >
              <title>{name}</title>
              <rect x="-19" y="-37" width="38" height="43" rx="13" fill="transparent" />
              <g className="iran-map__marker-glyph" transform="translate(-15 -35)">
                <MapPin type={marker.type} status={marker.status} width={30} height={36} />
              </g>
            </g>
          );
        })}
      </svg>

      <div className="iran-map__controls" aria-label="کنترل‌های نقشه">
        <div className="iran-map__zoom">
          <button type="button" aria-label="بزرگ‌نمایی" onClick={() => changeZoom(1.3)} disabled={view.zoom >= maxZoom}>
            <MapControlIcon name="plus" />
          </button>
          <button type="button" aria-label="کوچک‌نمایی" onClick={() => changeZoom(1 / 1.3)} disabled={view.zoom <= initialView.zoom}>
            <MapControlIcon name="minus" />
          </button>
        </div>
        <button type="button" aria-label="نمای اولیهٔ نقشه" onClick={() => setView(initialView)}>
          <MapControlIcon name="reset" />
        </button>
      </div>
    </div>
  );
}