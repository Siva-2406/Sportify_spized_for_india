import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export function SearchableSelect({
  id,
  label,
  value = "",
  options = [],
  placeholder = "Select an option",
  searchPlaceholder = "Type to search...",
  disabled = false,
  required = false,
  onChange,
  error = ""
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    } else {
      setQuery("");
    }
  }, [open]);

  const handleSelect = (opt) => {
    onChange?.(opt);
    setOpen(false);
  };

  return (
    <div className="dk-search-select" ref={containerRef}>
      {label && (
        <label htmlFor={id} className="dk-ss-label">
          {label} {required && <span aria-hidden="true">*</span>}
        </label>
      )}
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={Boolean(error)}
        className={`dk-ss-trigger ${open ? "is-open" : ""} ${error ? "has-error" : ""}`}
        onClick={() => !disabled && setOpen((prev) => !prev)}
      >
        <span className={value ? "dk-ss-value" : "dk-ss-placeholder"}>
          {value || placeholder}
        </span>
        <ChevronDown size={15} className="dk-ss-chevron" aria-hidden="true" />
      </button>

      {open && (
        <div className="dk-ss-popover" role="listbox" aria-label={label || placeholder}>
          <div className="dk-ss-search-row">
            <Search size={14} aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
            />
            {query && (
              <button
                type="button"
                className="dk-ss-clear"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>
          <div className="dk-ss-list">
            {filtered.length === 0 ? (
              <div className="dk-ss-empty">No matches found</div>
            ) : (
              filtered.map((opt) => {
                const selected = opt === value;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={`dk-ss-option ${selected ? "selected" : ""}`}
                    onClick={() => handleSelect(opt)}
                  >
                    <span>{opt}</span>
                    {selected && <Check size={14} aria-hidden="true" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {error && <span className="si-field-error">{error}</span>}
    </div>
  );
}
