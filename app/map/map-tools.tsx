import { useEffect, useId, useRef, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "../icons";
import {
  formatLabels,
  persianNumber,
  statusLabels,
  type Format,
  type Listing,
  type Status,
} from "../listings";
import { MapPin } from "../map-pin";
import "./map-tools.css";

export type MapToolsMode = "filters" | "select" | null;

type MapToolsProps = {
  mode: MapToolsMode;
  onMode: (mode: MapToolsMode) => void;
  query: string;
  onQuery: (value: string) => void;
  status: Status | "all";
  onStatus: (value: Status | "all") => void;
  format: Format | "all";
  onFormat: (value: Format | "all") => void;
  results: readonly Listing[];
  onSelect: (id: string) => void;
  onResetFilters: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  minZoom?: boolean;
  maxZoom?: boolean;
};

const toolPaths = {
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  reset: <>
    <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
    <circle cx="12" cy="12" r="7" />
    <circle cx="12" cy="12" r="2" />
  </>,
  select: <path d="m5 3 14.5 9.5-6.1 1.2-2.7 5.8L5 3Z" />,
};

function ToolIcon({ name }: { name: keyof typeof toolPaths }) {
  return (
    <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {toolPaths[name]}
    </svg>
  );
}

function ToolButton({ children, label, onClick, disabled }: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button className="map-tools__action" type="button" aria-label={label} data-tip={label} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

function FilterFields({ props, hasFilters }: { props: MapToolsProps; hasFilters: boolean }) {
  const { query, onQuery, status, onStatus, format, onFormat, results, onResetFilters, onMode } = props;
  const searchId = useId();
  const statusId = useId();
  const formatId = useId();

  function showResults(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (results.length) onMode("select");
  }

  return (
    <form className="map-tools__filter-form" onSubmit={showResults}>
      <label className="map-tools__label" htmlFor={searchId}>جستجوی سازه</label>
      <div className="map-tools__search">
        <Icon name="search" size={18} />
        <input id={searchId} name="query" type="search" value={query} placeholder="شهر، منطقه یا نام سازه" onChange={(event) => onQuery(event.target.value)} />
        {query && (
          <button type="button" className="map-tools__clear" aria-label="پاک کردن عبارت جستجو" onClick={() => onQuery("")}>
            <Icon name="close" size={15} />
          </button>
        )}
      </div>
      <div className="map-tools__filter-grid">
        <div>
          <label className="map-tools__label" htmlFor={statusId}>وضعیت اجاره</label>
          <div className="map-tools__select-wrap">
            <select id={statusId} name="status" value={status} onChange={(event) => onStatus(event.target.value as MapToolsProps["status"])}>
              <option value="all">همه وضعیت‌ها</option>
              {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <Icon name="down" size={15} />
          </div>
        </div>
        <div>
          <label className="map-tools__label" htmlFor={formatId}>نوع سازه</label>
          <div className="map-tools__select-wrap">
            <select id={formatId} name="format" value={format} onChange={(event) => onFormat(event.target.value as MapToolsProps["format"])}>
              <option value="all">همه سازه‌ها</option>
              {Object.entries(formatLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <Icon name="down" size={15} />
          </div>
        </div>
      </div>
      <div className="map-tools__filter-footer">
        <p role="status">{persianNumber.format(results.length)} سازه پیدا شد</p>
        <button type="button" className="map-tools__text-action" onClick={onResetFilters} disabled={!hasFilters}>پاک کردن فیلترها</button>
      </div>
      <button type="submit" className="map-tools__primary" disabled={!results.length}>
        مشاهده نتیجه‌ها
        <Icon name="left" size={17} />
      </button>
    </form>
  );
}

function ResultList({ results, onSelect, onOpenFilters }: {
  results: MapToolsProps["results"];
  onSelect: MapToolsProps["onSelect"];
  onOpenFilters: () => void;
}) {
  return (
    <>
      <p className="map-tools__result-count" role="status">{persianNumber.format(results.length)} سازه</p>
      {results.length ? (
        <ul className="map-tools__results">
          {results.map((listing) => (
            <li key={listing.id}>
              <button type="button" className="map-tools__result" onClick={() => onSelect(listing.id)}>
                <span className="map-tools__result-icon"><MapPin type={listing.type} status={listing.status} width={25} height={31} /></span>
                <span className="map-tools__result-copy">
                  <strong>{listing.title}</strong>
                  <span>{listing.city} · {statusLabels[listing.status]}</span>
                </span>
                <Icon name="left" size={17} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="map-tools__empty">
          <Icon name="search" size={23} />
          <p>سازه‌ای با این فیلترها پیدا نشد.</p>
          <button type="button" className="map-tools__text-action" onClick={onOpenFilters}>تغییر فیلترها</button>
        </div>
      )}
    </>
  );
}

export default function MapTools(props: MapToolsProps) {
  const { mode, onMode, query, status, format, results, onSelect, onZoomIn, onZoomOut, onResetView, minZoom, maxZoom } = props;
  const filterRef = useRef<HTMLButtonElement>(null);
  const selectRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const panelId = useId();
  const panelHeadingId = useId();
  const hasFilters = Boolean(query.trim()) || status !== "all" || format !== "all";

  useEffect(() => {
    if (mode) headingRef.current?.focus();
  }, [mode]);

  function closePanel() {
    onMode(null);
    const button = mode === "filters" ? filterRef.current : selectRef.current;
    button?.focus();
  }

  function handleEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && mode) {
      event.stopPropagation();
      closePanel();
    }
  }

  return (
    <div className="map-tools" dir="rtl" data-mode={mode ?? undefined} onKeyDown={handleEscape}>
      <div className="map-tools__column" role="group" aria-label="ابزارهای نقشه">
        <button ref={filterRef} className="map-tools__action" type="button" aria-label="جستجو و فیلتر" aria-expanded={mode === "filters"} aria-controls={mode === "filters" ? panelId : undefined} data-tip="جستجو و فیلتر" onClick={() => onMode(mode === "filters" ? null : "filters")}>
          <Icon name="filter" size={22} />
          {hasFilters && <span className="map-tools__active-dot" aria-hidden="true" />}
        </button>
        <button ref={selectRef} className="map-tools__action" type="button" aria-label="انتخاب سازه" aria-expanded={mode === "select"} aria-controls={mode === "select" ? panelId : undefined} data-tip="انتخاب سازه" onClick={() => onMode(mode === "select" ? null : "select")}>
          <ToolIcon name="select" />
        </button>
        <div className="map-tools__divider" aria-hidden="true" />
        <ToolButton label="بزرگ‌نمایی" onClick={onZoomIn} disabled={maxZoom}><ToolIcon name="plus" /></ToolButton>
        <ToolButton label="کوچک‌نمایی" onClick={onZoomOut} disabled={minZoom}><ToolIcon name="minus" /></ToolButton>
        <ToolButton label="بازنشانی نمای شهر" onClick={onResetView}><ToolIcon name="reset" /></ToolButton>
      </div>
      {mode && (
        <section className="map-tools__panel" id={panelId} aria-labelledby={panelHeadingId}>
          <div className="map-tools__panel-header">
            <h2 id={panelHeadingId} ref={headingRef} tabIndex={-1}>{mode === "filters" ? "جستجو و فیلتر" : "انتخاب سازه"}</h2>
            <button type="button" className="map-tools__panel-close" aria-label="بستن پنل ابزار نقشه" onClick={closePanel}>
              <Icon name="close" size={20} />
            </button>
          </div>
          {mode === "filters"
            ? <FilterFields props={props} hasFilters={hasFilters} />
            : <ResultList results={results} onSelect={onSelect} onOpenFilters={() => onMode("filters")} />}
        </section>
      )}
    </div>
  );
}
