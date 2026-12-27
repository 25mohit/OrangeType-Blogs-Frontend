"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export type CustomSelectOption = {
  value: string;
  label: string;
};

type CustomSelectProps = {
  value: string;
  options: readonly CustomSelectOption[];
  placeholder: string;
  ariaLabel: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

export function CustomSelect({ value, options, placeholder, ariaLabel, disabled = false, onChange }: CustomSelectProps) {
  const [activeValue, setActiveValue] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const selectedOption = options.find((option) => option.value === value);
  const activeIndex = options.findIndex((option) => option.value === activeValue);
  const open = activeValue !== null && !disabled && activeIndex >= 0;

  // Discard a removed or disabled choice so it cannot reopen the menu later.
  if (!open && activeValue !== null) setActiveValue(null);

  useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setActiveValue(null);
    };
    document.addEventListener("pointerdown", handleOutsideClick);
    return () => document.removeEventListener("pointerdown", handleOutsideClick);
  }, []);

  function optionId(optionValue: string) {
    return `${listboxId}-option-${encodeURIComponent(optionValue)}`;
  }

  function openMenu() {
    if (disabled || !options.length) return;
    setActiveValue((selectedOption ?? options[0]).value);
  }

  function selectOption(optionValue: string) {
    onChange(optionValue);
    setActiveValue(null);
  }

  return (
    <div ref={rootRef} className="relative mt-2">
      <button
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={open ? optionId(activeValue) : undefined}
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={(event) => {
          event.currentTarget.focus();
          if (open) setActiveValue(null);
          else openMenu();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) {
              openMenu();
              return;
            }
            const direction = event.key === "ArrowDown" ? 1 : -1;
            const nextIndex = (activeIndex + direction + options.length) % options.length;
            setActiveValue(options[nextIndex].value);
          } else if (event.key === "Enter" && open) {
            event.preventDefault();
            selectOption(activeValue);
          } else if (event.key === "Escape" && open) {
            event.preventDefault();
            event.stopPropagation();
            setActiveValue(null);
          } else if (event.key === "Tab") {
            setActiveValue(null);
          }
        }}
        className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border bg-white px-3 text-left text-sm font-medium outline-none transition-colors ${open ? "border-orange-500 ring-2 ring-orange-100" : "border-stone-200 hover:border-stone-300"} ${selectedOption ? "text-stone-800" : "text-stone-400"}`}
      >
        <span>{selectedOption?.label || placeholder}</span>
        <ChevronDown aria-hidden="true" className={`h-4 w-4 shrink-0 text-stone-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          onMouseDown={(event) => event.preventDefault()}
          className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-stone-200 bg-white p-1.5 shadow-[0_16px_45px_rgba(28,25,23,0.16)]"
        >
          {options.map((option) => {
            const selected = option.value === value;
            const active = option.value === activeValue;
            return (
              <button
                key={option.value}
                id={optionId(option.value)}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={selected}
                onMouseEnter={() => setActiveValue(option.value)}
                onClick={() => selectOption(option.value)}
                className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-sm font-medium transition-colors ${active ? "bg-stone-100 text-stone-950" : "text-stone-600"}`}
              >
                <span>{option.label}</span>
                {selected && <Check aria-hidden="true" className="h-4 w-4 text-orange-600" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
