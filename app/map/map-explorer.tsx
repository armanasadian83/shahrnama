"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useBookingCart } from "../booking-cart";
import { BrandMark, Icon } from "../icons";
import { findCity, type IranCity, type LocationSelection } from "../location-data";
import LocationPicker from "../location-picker";
import { useLocationPreference } from "../location-preference";
import {
  filterListings,
  formatLabels,

  persianNumber,
  statusLabels,
  type Format,
  type Status,
} from "../listings";
import { MapPin } from "../map-pin";
import ListingDialog from "./listing-dialog";
import MapTools, { type MapToolsMode } from "./map-tools";
import StreetMap, { type MapCommand, type ZoomState } from "./street-map";
import "./map-explorer.css";

const formats: Format[] = ["billboard", "straboard"];
const statuses: Status[] = ["available", "rented", "unavailable"];

export default function MapExplorer() {
  const { entries } = useBookingCart();
  const router = useRouter();
  const { selection, ready, saveLocation } = useLocationPreference();
  const search = useSearchParams();
  const [changingLocation, setChangingLocation] = useState(false);
  const provinceId = search.get("province") ?? "";
  const city = findCity(provinceId, search.get("city") ?? "");
  const cartCount = entries.length;

  function applyLocation(location: LocationSelection) {
    if (!findCity(location.provinceId, location.cityId)) return;
    saveLocation(location);
    const query = new URLSearchParams({ province: location.provinceId, city: location.cityId });
    router.replace("/map?" + query.toString(), { scroll: false });
    setChangingLocation(false);
  }

  return (
    <main className="map-explorer" aria-labelledby="street-map-heading">
      <h1 className="sr-only" id="street-map-heading">
        {city ? "نقشه سازه‌های تبلیغاتی " + city.name : "نقشه سازه‌های تبلیغاتی ایران"}
      </h1>
      {city && <CityMap key={city.id} city={city} />}
      <Link href="/" className="map-home" aria-label="شهرنما، بازگشت به صفحه اصلی" title="بازگشت به صفحه اصلی">
        <BrandMark />
        <span>شهرنما</span>
        <span className="map-home__back"><Icon name="left" size={18} /></span>
      </Link>
      <Link href="/cart" className="map-cart" aria-label={cartCount ? "سبد خرید، " + persianNumber.format(cartCount) + " سازه" : "سبد خرید"} title="سبد خرید">
        <Icon name="cart" size={24} />
        {cartCount > 0 && <span className="map-cart__count" aria-hidden="true">{persianNumber.format(cartCount)}</span>}
      </Link>
      {city && (
        <button type="button" className="button map-city" aria-label={"تغییر استان و شهر، " + city.name} onClick={() => setChangingLocation(true)}>
          <Icon name="pin" size={17} />
          <span>{city.name}</span>
          <Icon name="down" size={14} />
        </button>
      )}
      <LocationPicker
        open={ready && (!city || changingLocation)}
        initialProvinceId={city ? provinceId : selection.provinceId}
        initialCityId={city?.id ?? ""}
        requireCity
        onApply={applyLocation}
        onClose={() => {
          if (city) setChangingLocation(false);
          else router.replace("/");
        }}
      />
    </main>
  );
}

function CityMap({ city }: { city: IranCity }) {
  const cart = useBookingCart();
  const router = useRouter();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<MapToolsMode>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [format, setFormat] = useState<Format | "all">("all");
  const [command, setCommand] = useState<MapCommand | null>(null);
  const [zoom, setZoom] = useState<ZoomState | null>(null);
  const { listings, inventoryLoading, inventoryError } = cart;
  const inventory = useMemo(() => listings.filter((listing) => listing.cityId === city.id), [city.id, listings]);
  const results = useMemo(() => filterListings(query, status, format, inventory), [query, status, format, inventory]);
  const selected = inventory.find((listing) => listing.id === selectedId);

  function moveMap(type: MapCommand["type"], id?: string) {
    setCommand((previous) => ({ type, id, sequence: (previous?.sequence ?? 0) + 1 }));
  }

  function showListing(id: string) {
    setSelectedId(id);
    setDetailsOpen(true);
  }

  function selectResult(id: string) {
    moveMap("focus", id);
    showListing(id);
  }

  function resetFilters() {
    setQuery("");
    setStatus("all");
    setFormat("all");
  }

  return (
    <>
      <div className="map-explorer__canvas">
        <StreetMap
          city={city}
          locations={results}
          selectedId={selectedId}
          onSelect={showListing}
          command={command}
          onZoomChange={setZoom}
        />
      </div>
      <MapTools
        mode={mode}
        onMode={setMode}
        query={query}
        onQuery={setQuery}
        status={status}
        onStatus={setStatus}
        format={format}
        onFormat={setFormat}
        results={results}
        onSelect={selectResult}
        onResetFilters={resetFilters}
        onZoomIn={() => moveMap("in")}
        onZoomOut={() => moveMap("out")}
        onResetView={() => moveMap("reset")}
        minZoom={!zoom?.canZoomOut}
        maxZoom={!zoom?.canZoomIn}
      />
      <aside className="map-explorer__legend" aria-label="راهنمای نقشه">
        <ul className="map-explorer__legend-list" aria-label="نوع سازه">
          {formats.map((format) => (
            <li key={format}>
              <MapPin type={format} width={16} height={20} />
              {formatLabels[format]}
            </li>
          ))}
        </ul>
        <ul className="map-explorer__legend-list map-explorer__legend-status" aria-label="وضعیت اجاره">
          {statuses.map((status) => (
            <li key={status} className={status}>
              <span className="map-explorer__status-dot" aria-hidden="true" />
              {statusLabels[status]}
            </li>
          ))}
        </ul>
      </aside>
      {inventory.length === 0 && (
        <p className="map-explorer__empty" role="status">
          {inventoryLoading ? "در حال بارگذاری سازه‌ها…" : inventoryError ? "بارگذاری سازه‌ها انجام نشد." : "برای " + city.name + " هنوز سازه‌ای ثبت نشده است."}
        </p>
      )}
      <ListingDialog
        listing={detailsOpen ? selected ?? null : null}
        onClose={() => setDetailsOpen(false)}
        hasInCart={cart.has}
        onAdd={(listing, period) => {
          const destination = cart.add(listing, period);
          if (!destination) return;
          setDetailsOpen(false);
          router.push(destination);
        }}
        onOpenCart={() => router.push("/cart")}
      />
    </>
  );
}
