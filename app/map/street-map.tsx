"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { LatLngBounds, LatLngTuple, LayerGroup, Map as LeafletMap, MaplibreGL, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";
import { iranOutline } from "../iran-geography";
import { statusLabels, type Listing } from "../listings";
import { createMapPinElement } from "../map-pin";
import "./street-map.css";

const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const VECTOR_STYLE_URL = "/maps/shahrnama-night.json";
const RTL_PLUGIN_URL = "https://unpkg.com/@mapbox/mapbox-gl-rtl-text@0.3.0/dist/mapbox-gl-rtl-text.js";
const FIT_PADDING: [number, number] = [32, 44];
const MIN_CITY_ZOOM = 10;
const DEFAULT_CITY_RADIUS_KM = 14;
const CITY_PAN_RADIUS_KM = 32;
const MAX_ZOOM = 19;
const STREET_ZOOM = 15;

type Leaflet = typeof import("leaflet");

export type MapCommand = { type: "in" | "out" | "reset" | "focus"; sequence: number; id?: string };
export type ZoomState = { level: number; canZoomIn: boolean; canZoomOut: boolean };

type CityViewport = { lat: number; lng: number; name?: string; radiusKm?: number };

type StreetMapProps = {
  city: CityViewport;
  locations: readonly Listing[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  command: MapCommand | null;
  onZoomChange?: (zoom: ZoomState) => void;
};

type MarkerEntry = { marker: Marker; location: Listing };
type MapRuntime = {
  map: LeafletMap;
  center: LatLngTuple;
  markerLayer: LayerGroup;
  leaflet: Leaflet;
  markers: Map<string, MarkerEntry>;
};

type TileStatus = "loading" | "ready" | "unavailable";
type Basemap = "vector" | "raster";

// The local Natural Earth outline is stored in the homepage's display projection.
function outlineCoordinates(): LatLngTuple[][][] {
  return iranOutline.split(/(?=M)/).filter(Boolean).map((ring) => [
    Array.from(ring.matchAll(/([\d.-]+) ([\d.-]+)/g), ([, x, y]) => [
      32.8 - (Number(y) - 210) / 23.5,
      54.25 + (Number(x) - 410) / 23,
    ]),
  ]);
}

function configureCityView(
  leaflet: Leaflet,
  map: LeafletMap,
  center: LatLngTuple,
  bounds: LatLngBounds,
  reset: boolean,
) {
  map.setMinZoom(MIN_CITY_ZOOM);
  const overviewZoom = map.getBoundsZoom(bounds, false, leaflet.point(FIT_PADDING).multiplyBy(2));
  map.setMinZoom(overviewZoom);
  if (reset) map.setView(center, overviewZoom, { animate: false });
}

let rtlPlugin: Promise<void> | undefined;

function supportsVectorMap() {
  const context = document.createElement("canvas").getContext("webgl2");
  if (!context) return false;
  context.getExtension("WEBGL_lose_context")?.loseContext();
  return true;
}

function addBasemap(
  leaflet: Leaflet,
  map: LeafletMap,
  showTileStatus: (status: TileStatus) => void,
  showBasemap: (basemap: Basemap) => void,
) {
  let active = true;
  let rasterAdded = false;
  let vectorLoaded = false;
  let vectorLayer: MaplibreGL | undefined;

  function addRaster() {
    if (!active || rasterAdded) return;
    rasterAdded = true;
    clearTimeout(timer);
    const failedLayer = vectorLayer;
    if (failedLayer) {
      requestAnimationFrame(() => {
        if (!active || !map.hasLayer(failedLayer)) return;
        if (!failedLayer.getMaplibreMap()) {
          failedLayer.onRemove = function () {
            this.getContainer()?.remove();
            return this;
          };
        }
        map.removeLayer(failedLayer);
      });
    }

    showBasemap("raster");
    showTileStatus("loading");
    let failedInView = false;
    leaflet.tileLayer(TILE_URL, {
      className: "street-map__raster",
      maxZoom: MAX_ZOOM,
      noWrap: true,
      updateWhenIdle: true,
      keepBuffer: 1,
      referrerPolicy: "strict-origin-when-cross-origin",
    })
      .on("loading", () => { failedInView = false; })
      .on("tileerror", () => { failedInView = true; })
      .on("load", () => {
        if (active) showTileStatus(failedInView ? "unavailable" : "ready");
      })
      .addTo(map);
  }

  async function addVector() {
    if (!supportsVectorMap()) {
      addRaster();
      return;
    }

    const [maplibre, bridge] = await Promise.all([
      import("maplibre-gl"),
      import("@maplibre/maplibre-gl-leaflet"),
    ]);
    if (!active || rasterAdded) return;

    rtlPlugin ??= maplibre.setRTLTextPlugin(RTL_PLUGIN_URL, false).catch((error: unknown) => {
      rtlPlugin = undefined;
      throw error;
    });
    await rtlPlugin;
    if (!active || rasterAdded) return;

    const vector = bridge.maplibreGL({
      style: VECTOR_STYLE_URL,
      attributionControl: false,
      interactive: false,
      renderWorldCopies: false,
    });
    vectorLayer = vector;
    vector.addTo(map);
    const vectorMap = vector.getMaplibreMap();

    vectorMap.once("load", () => {
      if (!active || rasterAdded) return;
      vectorLoaded = true;
      clearTimeout(timer);
      showBasemap("vector");
      showTileStatus("ready");
    });
    vectorMap.on("error", () => {
      if (!vectorLoaded && !vectorMap.getStyle()) addRaster();
    });
    vectorMap.on("webglcontextlost", addRaster);
  }

  const timer = setTimeout(addRaster, 15000);
  void addVector().catch(addRaster);

  return () => {
    active = false;
    clearTimeout(timer);
  };
}

function updateMarker(entry: MarkerEntry, location: Listing) {
  const icon = entry.marker.getElement();
  if (entry.location !== location) {
    entry.marker.setLatLng([location.lat, location.lng]);
  }

  if (icon && (entry.location.type !== location.type || entry.location.status !== location.status)) {
    icon.replaceChildren(createMapPinElement(location.type, location.status));
  }
  entry.location = location;
  if (icon) {
    icon.dataset.status = location.status;
    icon.dataset.type = location.type;
    icon.setAttribute("aria-label", [location.title, location.city, statusLabels[location.status]].join("، "));
    icon.setAttribute("aria-haspopup", "dialog");
  }
}

function addMarker(runtime: MapRuntime, location: Listing, select: (id: string) => void) {
  const marker = runtime.leaflet.marker([location.lat, location.lng], {
    icon: runtime.leaflet.divIcon({
      className: "street-map__marker",
      html: createMapPinElement(location.type, location.status),
      iconSize: [44, 48],
      iconAnchor: [22, 43],
    }),
    keyboard: true,
    riseOnHover: true,
  }).on("click", () => select(location.id));
  marker.addTo(runtime.markerLayer);

  const entry = { marker, location };
  updateMarker(entry, location);
  marker.getElement()?.addEventListener("keydown", (event) => {
    if (event.key === " ") {
      event.preventDefault();
      select(location.id);
    }
  });
  return entry;
}

export default function StreetMap({ city, locations, selectedId, onSelect, command, onZoomChange }: StreetMapProps) {
  const { lat, lng, radiusKm = DEFAULT_CITY_RADIUS_KM } = city;
  const canvas = useRef<HTMLDivElement>(null);
  const completedCommand = useRef<number | null>(null);
  const closingMap = useRef<Promise<void> | null>(null);
  const [runtime, setRuntime] = useState<MapRuntime | null>(null);
  const [tileStatus, setTileStatus] = useState<TileStatus>("loading");
  const [basemap, setBasemap] = useState<Basemap>("vector");
  const selectLocation = useEffectEvent((id: string) => onSelect(id));
  const emitZoomState = useEffectEvent((map: LeafletMap) => {
    const level = map.getZoom();
    onZoomChange?.({ level, canZoomIn: level < map.getMaxZoom(), canZoomOut: level > map.getMinZoom() });
  });

  useEffect(() => {
    const canvasElement = canvas.current;
    if (!canvasElement) return;

    let disposed = false;
    let map: LeafletMap | undefined;
    let resize: ResizeObserver | undefined;
    let stopBasemap: (() => void) | undefined;

    async function initialize(element: HTMLDivElement) {
      const leaflet = await import("leaflet");
      await closingMap.current;
      if (disposed) return;

      const center: LatLngTuple = [lat, lng];
      const cityCenter = leaflet.latLng(center);
      const coverage = cityCenter.toBounds(radiusKm * 2000);
      const panBounds = cityCenter.toBounds(Math.max(radiusKm, CITY_PAN_RADIUS_KM) * 2000);
      map = leaflet.map(element, {
        attributionControl: false,
        zoomControl: false,
        minZoom: MIN_CITY_ZOOM,
        maxZoom: MAX_ZOOM,
        zoomSnap: 0.25,
        maxBounds: panBounds,
        bounceAtZoomLimits: false,
        maxBoundsViscosity: 1,
        trackResize: false,
      });

      const currentMap = map;
      configureCityView(leaflet, currentMap, center, coverage, true);
      const outlinePane = currentMap.createPane("street-map-outline");
      outlinePane.style.zIndex = "190";
      outlinePane.style.pointerEvents = "none";
      leaflet.polygon(outlineCoordinates(), {
        pane: "street-map-outline",
        fillColor: "#e7eadf",
        fillOpacity: 1,
        color: "#a9b5a8",
        weight: 1.4,
        interactive: false,
      }).addTo(currentMap);

      stopBasemap = addBasemap(leaflet, currentMap, setTileStatus, setBasemap);
      leaflet.control.scale({ position: "bottomleft", metric: true, imperial: false, maxWidth: 105 }).addTo(currentMap);

      const updateZoom = () => emitZoomState(currentMap);
      currentMap.on("zoomend zoomlevelschange", updateZoom);
      const markerLayer = leaflet.layerGroup().addTo(currentMap);
      resize = new ResizeObserver(() => {
        if (disposed) return;
        const atOverview = currentMap.getZoom() === currentMap.getMinZoom();
        currentMap.invalidateSize();
        configureCityView(leaflet, currentMap, center, coverage, atOverview);
        updateZoom();
      });
      resize.observe(element);
      completedCommand.current = null;
      setRuntime({ map: currentMap, center, markerLayer, leaflet, markers: new Map() });
      updateZoom();
    }

    void initialize(canvasElement).catch(() => {
      if (!disposed) setTileStatus("unavailable");
    });

    return () => {
      disposed = true;
      resize?.disconnect();
      stopBasemap?.();
      const currentMap = map;
      if (currentMap) {
        // The vector bridge schedules its resize work on the next animation frame.
        // Leave the map attached until that queued work has finished.
        closingMap.current = new Promise((resolve) => {
          requestAnimationFrame(() => {
            currentMap.remove();
            resolve();
          });
        });
      }
    };
  }, [lat, lng, radiusKm]);

  useEffect(() => {
    if (!runtime) return;
    const visibleIds = new Set(locations.map(({ id }) => id));
    for (const [id, entry] of runtime.markers) {
      if (!visibleIds.has(id)) {
        runtime.markerLayer.removeLayer(entry.marker);
        runtime.markers.delete(id);
      }
    }

    for (const location of locations) {
      const entry = runtime.markers.get(location.id);
      if (entry) {
        updateMarker(entry, location);
      } else {
        runtime.markers.set(location.id, addMarker(runtime, location, (id) => selectLocation(id)));
      }
    }

    for (const [id, { marker }] of runtime.markers) {
      const selected = id === selectedId;
      marker.setZIndexOffset(selected ? 500 : 0);
      marker.getElement()?.setAttribute("data-selected", String(selected));
    }
  }, [locations, runtime, selectedId]);

  useEffect(() => {
    if (!runtime || !command || completedCommand.current === command.sequence) return;
    completedCommand.current = command.sequence;
    const { map, center } = runtime;

    switch (command.type) {
      case "in":
        map.zoomIn();
        break;
      case "out":
        map.zoomOut();
        break;
      case "reset":
        map.setView(center, map.getMinZoom(), { animate: false });
        break;
      case "focus": {
        const location = locations.find(({ id }) => id === command.id);
        if (location) {
          map.setView([location.lat, location.lng], Math.max(map.getZoom(), STREET_ZOOM), { animate: false });
        }
        break;
      }
    }
  }, [command, locations, runtime]);

  return (
    <div className="street-map" data-tile-status={tileStatus} data-basemap={basemap}>
      <div
        ref={canvas}
        className="street-map__canvas"
        role="region"
        aria-label={city.name ? "نقشهٔ خیابان‌های " + city.name + " و موقعیت سازه‌ها" : "نقشهٔ خیابان‌های شهر و موقعیت سازه‌ها"}
        aria-keyshortcuts="+ - ArrowUp ArrowDown ArrowLeft ArrowRight"
      />
      <div className="street-map__attribution" dir="ltr">
        {basemap === "vector" && (
          <>
            <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a>
            {" · © "}
            <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">OpenMapTiles</a>
            {" · "}
          </>
        )}
        © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>
      </div>
      {tileStatus !== "ready" && (
        <p className="street-map__message" role="status">{tileStatus === "loading" ? "در حال بارگذاری نقشهٔ خیابان‌ها…" : "نقشهٔ خیابان‌ها کامل بارگذاری نشد."}</p>
      )}
    </div>
  );
}
