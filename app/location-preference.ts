"use client";

import { useSyncExternalStore } from "react";
import { findCity, findProvince, type LocationSelection } from "./location-data";

const storageKey = "shahrnama-location-v1";
const changeEvent = storageKey + "-change";
const emptySelection: LocationSelection = { provinceId: "", cityId: "" };
let fallback: string | null = null;

function readStoredLocation() {
  if (fallback !== null) return fallback;
  try {
    return window.localStorage.getItem(storageKey) ?? "";
  } catch {
    return "";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function resolveLocation(value: string | null): LocationSelection {
  if (!value) return emptySelection;
  try {
    const data = JSON.parse(value) as Partial<LocationSelection> | null;
    const province = typeof data?.provinceId === "string" ? findProvince(data.provinceId) : undefined;
    if (!province) return emptySelection;
    const city = typeof data?.cityId === "string" ? findCity(province.id, data.cityId) : undefined;
    return { provinceId: province.id, cityId: city?.id ?? "" };
  } catch {
    return emptySelection;
  }
}

function saveLocation(selection: LocationSelection) {
  const value = JSON.stringify(selection);
  try {
    window.localStorage.setItem(storageKey, value);
    fallback = null;
  } catch {
    fallback = value;
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function useLocationPreference() {
  const rawSelection = useSyncExternalStore(subscribe, readStoredLocation, () => null);
  return { selection: resolveLocation(rawSelection), ready: rawSelection !== null, saveLocation };
}
