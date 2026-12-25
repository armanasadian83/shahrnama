"use client";

import Image from "next/image";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "../icons";
import {
  formatLabels,
  type Listing,
  type Period,
  periodLabels,
  persianNumber,
  statusLabels,
} from "../listings";
import "./listing-dialog.css";

type ListingDialogProps = {
  listing: Listing | null;
  onClose: () => void;
  hasInCart: (id: string, period: Period) => boolean;
  onAdd: (listing: Listing, period: Period) => void;
  onOpenCart: () => void;
};

const rentalPeriods: Period[] = ["month", "year"];

export default function ListingDialog({ listing, ...actions }: ListingDialogProps) {
  return listing ? <ListingDetails key={listing.id} listing={listing} {...actions} /> : null;
}

function ListingDetails({
  listing,
  onClose,
  hasInCart,
  onAdd,
  onOpenCart,
}: Omit<ListingDialogProps, "listing"> & { listing: Listing }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const addressId = useId();
  const [photo, setPhoto] = useState(0);
  const [period, setPeriod] = useState<Period>("month");
  const photoCount = listing.images.length;
  const activePhoto = Math.min(photo, Math.max(0, photoCount - 1));
  const image = listing.images[activePhoto];
  const available = listing.status === "available";
  const added = hasInCart(listing.id, period);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    titleRef.current?.focus({ preventScroll: true });

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  function close() {
    dialogRef.current?.close();
    onClose();
  }

  function changePhoto(step: number) {
    setPhoto((index) => (index + step + photoCount) % photoCount);
  }

  function reserve() {
    if (added) {
      close();
      onOpenCart();
      return;
    }

    onAdd(listing, period);
  }

  return (
    <dialog
      ref={dialogRef}
      className="map-listing"
      aria-labelledby={titleId}
      aria-describedby={addressId}
      data-has-photo={Boolean(image)}
      dir="rtl"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <button className="map-listing__close" type="button" onClick={close} aria-label="بستن جزئیات سازه">
        <Icon name="close" size={19} />
      </button>

      {image && (
        <div className="map-listing__gallery" data-format={listing.type}>
          <Image
            src={image}
            alt={"تصویر نمونه " + listing.title}
            fill
            unoptimized
            loading="eager"
          />
          {photoCount > 1 && (
            <div className="map-listing__photo-controls">
              <button type="button" onClick={() => changePhoto(-1)} aria-label="تصویر قبلی">
                <Icon name="right" size={17} />
              </button>
              <span aria-live="polite">
                {persianNumber.format(activePhoto + 1)} از {persianNumber.format(photoCount)}
              </span>
              <button type="button" onClick={() => changePhoto(1)} aria-label="تصویر بعدی">
                <Icon name="left" size={17} />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="map-listing__body">
        <div className="map-listing__heading">
          <h2 id={titleId} ref={titleRef} tabIndex={-1}>{listing.title}</h2>
          <span className={"status-pill " + listing.status}>
            <span aria-hidden="true" />
            {statusLabels[listing.status]}
          </span>
        </div>
        <p id={addressId} className="map-listing__address">
          <Icon name="pin" size={16} />
          <span>{listing.city}، {listing.address}</span>
        </p>

        <dl className="map-listing__facts">
          <div><dt>نوع سازه</dt><dd>{formatLabels[listing.type]}</dd></div>
          <div><dt>ابعاد سازه</dt><dd>{listing.size}</dd></div>
          <div><dt>روشنایی</dt><dd>{listing.lighting}</dd></div>
        </dl>

        <fieldset className="map-listing__rates" disabled={!available}>
          <legend>{available ? "مدت اجاره" : "تعرفه اجاره"}</legend>
          <div className="map-listing__options">
            {rentalPeriods.map((option) => (
              <label className="map-listing__option" key={option}>
                <input
                  className="sr-only"
                  type="radio"
                  name={titleId + "-period"}
                  checked={period === option}
                  onChange={() => setPeriod(option)}
                />
                <span>{periodLabels[option]}</span>
                <strong>
                  {persianNumber.format(listing.prices[option])} <small>تومان</small>
                </strong>
              </label>
            ))}
          </div>
        </fieldset>

        {available && (
          <button type="button" className="map-listing__reserve" onClick={reserve}>
            <Icon name={added ? "check" : "cart"} size={19} />
            {added ? "مشاهده سبد خرید" : "افزودن به سبد خرید"}
          </button>
        )}
      </div>
    </dialog>
  );
}
