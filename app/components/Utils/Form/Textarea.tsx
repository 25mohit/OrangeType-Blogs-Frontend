import React, { useId } from "react";

type TextareaFieldProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
    label: string;
    loading?: boolean;
    error?: boolean | string;
    small?: boolean;
};

const Textarea = ({
    label,
    small = false,
    className = "",
    disabled,
    loading,
    error,
    rows = 4,
    ...props
}: TextareaFieldProps) => {
    const id = useId();
    const hasError = Boolean(error);

    return (
        <div
            className={`relative border border-gray-100 bg-white rounded-lg shadow-sm ${className}`}
        >
            <textarea
                id={id}
                rows={rows}
                placeholder=" "
                disabled={disabled || loading}
                {...props}
                className={`
          peer
          w-full
          rounded-lg
          px-3
          pt-5
          pb-2
          text-sm
          outline-none
          resize-none
          ${disabled || loading ? "bg-gray-600 opacity-50 cursor-not-allowed" : ""}
          ${hasError
                        ? "border-red-500 focus:border-red-500"
                        : "border-gray-300 focus:border-orange-500"
                    }
        `}
            />

            {/* Floating Label */}
            <label
                htmlFor={id}
                className={`
          absolute
          left-2
          top-3
          text-gray-400
          text-sm
          pointer-events-none
          transition-all
          bg-white
          px-1
          duration-200
          peer-focus:-top-2
          peer-focus:text-xs
          peer-focus:text-orange-500
          peer-not-placeholder-shown:-top-2
          peer-not-placeholder-shown:text-xs
          ${hasError
                        ? "text-red-500 peer-focus:text-red-500"
                        : ""
                    }
        `}
            >
                {label}
            </label>

            {/* Error Text */}
            {typeof error === "string" && (
                <p className="text-red-500 text-xs mt-1">{error}</p>
            )}
        </div>
    );
};

export default Textarea;
