export function Tabs({ items = [], value, onChange, ariaLabel = "Sections" }) {
  return (
    <div className="si-tabs-list" role="tablist" aria-label={ariaLabel}>
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={`si-tab-btn ${active ? "active" : ""}`}
            onClick={() => onChange?.(item.value)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;
  return (
    <nav className="si-pagination" aria-label="Pagination">
      <button
        type="button"
        className="si-btn si-btn-outline si-btn-sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <span style={{ fontSize: 13, color: "var(--ink-secondary)", paddingInline: 8 }}>
        Page <strong>{page}</strong> of <strong>{totalPages}</strong>
      </span>
      <button
        type="button"
        className="si-btn si-btn-outline si-btn-sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
