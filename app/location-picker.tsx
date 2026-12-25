"use client";

import { type FormEvent, useId, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { findCity, findProvince, provinces, type LocationSelection } from "./location-data";
import "./location-picker.css";

type LocationPickerProps = {
  open: boolean;
  initialProvinceId: string;
  initialCityId?: string;
  requireCity?: boolean;
  onApply: (selection: LocationSelection) => void;
  onClose: () => void;
};

export default function LocationPicker({ open, ...props }: LocationPickerProps) {
  const preset = props.initialProvinceId + "/" + (props.initialCityId ?? "");
  return open ? <LocationDialog key={preset} {...props} /> : null;
}

function LocationDialog({
  initialProvinceId,
  initialCityId = "",
  requireCity = false,
  onApply,
  onClose,
}: Omit<LocationPickerProps, "open">) {
  const titleId = useId();
  const provinceFieldId = useId();
  const cityFieldId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const provinceRef = useRef<HTMLSelectElement>(null);
  const cityRef = useRef<HTMLSelectElement>(null);
  const [provinceId, setProvinceId] = useState(() => findProvince(initialProvinceId)?.id ?? "");
  const [cityId, setCityId] = useState(() => findCity(initialProvinceId, initialCityId)?.id ?? "");
  const province = findProvince(provinceId);
  const canApply = Boolean(province && (!requireCity || cityId));

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    const firstField = requireCity && findProvince(initialProvinceId) ? cityRef : provinceRef;
    firstField.current?.focus();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, [initialProvinceId, requireCity]);

  function close() {
    dialogRef.current?.close();
    onClose();
  }

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canApply) onApply({ provinceId, cityId });
  }

  return (
    <dialog
      className="location-picker"
      ref={dialogRef}
      dir="rtl"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="location-picker__panel">
        <header className="location-picker__header">
          <span className="location-picker__mark"><Icon name="pin" size={24} /></span>
          <div>
            <h2 id={titleId}>{requireCity ? "انتخاب شهر روی نقشه" : "انتخاب استان و شهر"}</h2>
            {requireCity && <p>نقشه روی شهر انتخابی متمرکز می‌شود.</p>}
          </div>
          <button type="button" className="icon-button location-picker__close" onClick={close} aria-label="بستن انتخاب موقعیت">
            <Icon name="close" size={20} />
          </button>
        </header>

        <form className="location-picker__fields" onSubmit={apply}>
          <div className="location-picker__field">
            <label htmlFor={provinceFieldId}>استان</label>
            <div className="location-picker__select">
              <select
                ref={provinceRef}
                id={provinceFieldId}
                required
                value={provinceId}
                onChange={(event) => {
                  setProvinceId(event.target.value);
                  setCityId("");
                }}
              >
                <option value="">انتخاب استان</option>
                {provinces.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
              </select>
              <Icon name="down" size={17} />
            </div>
          </div>

          <div className="location-picker__field">
            <label htmlFor={cityFieldId}>شهر</label>
            <div className="location-picker__select">
              <select
                ref={cityRef}
                id={cityFieldId}
                required={requireCity}
                disabled={!province}
                value={cityId}
                onChange={(event) => setCityId(event.target.value)}
              >
                <option value="">{province ? "انتخاب شهر" : "ابتدا استان را انتخاب کنید"}</option>
                {province?.cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
              </select>
              <Icon name="down" size={17} />
            </div>
          </div>

          <div className="location-picker__actions">
            <button type="submit" className="button button-green" disabled={!canApply}>
              {requireCity ? "مشاهده نقشه" : "ثبت موقعیت"}
              <Icon name="left" size={17} />
            </button>
            <button type="button" className="button location-picker__cancel" onClick={close}>بازگشت</button>
          </div>
        </form>

        <p className="location-picker__attribution">
          داده‌های جغرافیایی از <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a>
        </p>
      </div>
    </dialog>
  );
}
