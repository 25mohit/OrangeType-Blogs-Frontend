import React, { useId } from 'react'

type SelectFieldProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
    label: string
    loading?: boolean
    error?: boolean | string
    small?: boolean
    options: { value: string, label: string }[]
    value?: string
}
const Select = ({
    label,
    small = false,
    className = '',
    disabled,
    loading,
    error,
    options,
    value,
    ...props
}: SelectFieldProps) => {
    const id = useId()
    return (
        <div id={id} className={`${small ? 'h-9' : 'h-11'} border border-secondary focus-within:border-orange-500 shadow-sm bg-white rounded-lg relative ${className}`}>
            <label htmlFor={id} className={`text-sm text-gray-400 peer-focus:text-primary px-1 -top-2 bg-white text-xs left-3 absolute`}>{label}</label>
            <select {...props} value={value} className={`w-full text-sm h-full pl-2 outline-none text-heading`}>
                {
                    options.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))
                }
            </select>

        </div>
    )
}

export default Select