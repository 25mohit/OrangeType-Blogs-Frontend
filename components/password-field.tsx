"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  labelAction?: ReactNode;
  containerClassName?: string;
}

export function PasswordField({
  label,
  labelAction,
  containerClassName = "",
  className = "",
  id,
  disabled,
  ...inputProps
}: PasswordFieldProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className={containerClassName}>
      <div className="mb-2 flex items-center justify-between gap-4">
        <label htmlFor={inputId} className="text-sm font-semibold text-stone-700">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        <input
          {...inputProps}
          id={inputId}
          type={isVisible ? "text" : "password"}
          disabled={disabled}
          className={`field-control pr-12 ${className}`.trim()}
        />
        <button
          type="button"
          disabled={disabled}
          aria-label={isVisible ? "Hide password" : "Show password"}
          aria-pressed={isVisible}
          title={isVisible ? "Hide password" : "Show password"}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setIsVisible((current) => !current)}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-stone-400 transition-colors hover:text-orange-700 focus-visible:outline-none focus-visible:text-orange-700 disabled:pointer-events-none disabled:opacity-40"
        >
          {isVisible ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
        </button>
      </div>
    </div>
  );
}
