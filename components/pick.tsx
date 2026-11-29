"use client";

import { useEffect, useId, useState } from "react";

export function Pick({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const current = options.find((item) => item.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="field pick">
      <span id={id}>{label}</span>
      <button
        type="button"
        className="pick-btn"
        style={{ paddingInlineStart: "1.7rem", paddingInlineEnd: "2.8rem" }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}، ${current?.label ?? ""}`}
        onClick={() => setOpen((next) => !next)}
      >
        <span className="pick-value">{current?.label}</span>
      </button>
      {open ? (
        <>
          <button className="pick-scrim" type="button" tabIndex={-1} aria-label="بستن فهرست" onClick={() => setOpen(false)} />
          <div className="pick-menu" role="listbox" aria-labelledby={id}>
            {options.map((item) => (
              <button
                key={item.value}
                type="button"
                role="option"
                aria-selected={item.value === value}
                className="menu-row"
                onClick={() => {
                  onChange(item.value);
                  setOpen(false);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
