import React, { useId, useState } from 'react'
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa'

type InputFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
    label: string
    loading?: boolean,
    error?: boolean | string
    small?: boolean
}

const Input = ({
    label,
    type = 'text',
    small = false,
    className = '',
    disabled,
    loading,
    error,
    ...props
}: InputFieldProps) => {
    const id = useId()
    const hasError = Boolean(error)

    const isPassword = type === 'password'
    const [showPassword, setShowPassword] = useState(false)

    const inputType =
        isPassword ? (showPassword ? 'text' : 'password') : type

    return (
        <div id={id} className={`${small ? 'h-9' : 'h-11'} shadow-sm bg-white rounded-lg relative ${className}`}>
            <input type={inputType} {...props} id={id} placeholder=" " className={`
          peer
          w-full h-full
          rounded-lg
          ${disabled || loading ? 'bg-gray-600 opacity-50 cursor-not-allowed' : ''}
          px-3
          text-heading
          text-sm
          outline-none
          border 
          ${hasError
                    ? 'border-error focus:border-error'
                    : 'border-secondary focus:border-orange-500'
                }
          focus:border-orange-500
          ${type === "number" ? "appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" : ""}
        `} />
            <label className={`
          absolute
          rounded-lg
          left-3
          top-1/2
          -translate-y-1/2
          ${disabled || loading ? 'text-gray-500' : 'text-gray-400'}
          ${small ? 'text-[12px]' : 'text-sm'}
          pointer-events-none
          transition-all
          bg-white
          duration-200
          peer-focus:-top-2
          peer-focus:px-1
          peer-focus:bg-background-black
          peer-focus:text-xs
           ${hasError
                    ? 'text-error peer-focus:text-error'
                    : disabled || loading
                        ? 'text-gray-500'
                        : 'text-gray-400 peer-focus:text-primary'
                }
          peer-focus:-translate-y-0
          peer-not-placeholder-shown:-top-2
          peer-not-placeholder-shown:px-1
          peer-not-placeholder-shown:text-xs
          peer-not-placeholder-shown:-translate-y-0
        `} htmlFor={id}>{label}</label>
            {isPassword && !loading && (
                <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    disabled={disabled}
                    className="absolute right-3 top-1/2 cursor-pointer -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                    {showPassword ? <FaRegEye /> : <FaRegEyeSlash />}
                </button>
            )}
        </div>
    )
}

export default Input