"use client";

import { useId } from "react";

type CustomTextareaProps = {
  value: string;
  label: string;
  placeholder: string;
  maxLength?: number;
  disabled?: boolean;
  optional?: boolean;
  onChange: (value: string) => void;
};

export function CustomTextarea({
  value,
  label,
  placeholder,
  maxLength = 1000,
  disabled = false,
  optional = false,
  onChange
}: CustomTextareaProps) {
  const textareaId = useId();
  const countId = useId();

  return (
    <div className="mt-5">
      <label htmlFor={textareaId} className="block text-sm font-semibold text-stone-800">
        {label}
        {optional && <span className="ml-1 font-normal text-stone-400">(optional)</span>}
      </label>
      <div className="mt-2 overflow-hidden rounded-xl border border-stone-200 bg-white transition-[border-color,box-shadow] focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100">
        <textarea
          id={textareaId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={maxLength}
          disabled={disabled}
          rows={5}
          placeholder={placeholder}
          aria-describedby={countId}
          className="custom-textarea-input block min-h-32 w-full resize-none appearance-none border-0 bg-transparent px-4 pb-2 pt-3 text-sm leading-6 text-stone-800 outline-none placeholder:text-stone-400 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <div id={countId} className="px-4 pb-3 text-right text-xs tabular-nums text-stone-400" aria-live="polite">
          {value.length}/{maxLength}
        </div>
      </div>
    </div>
  );
}
