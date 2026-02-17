'use client'

import React, { useId, useState, KeyboardEvent } from 'react'
import { FaTimes } from 'react-icons/fa'

type MultiChipInputProps = {
    label: string
    value?: string[]
    onChange?: (values: string[]) => void
    small?: boolean
    error?: boolean | string
}

const MultiChipInput = ({
    label,
    value = [],
    onChange,
    small = false,
    error,
}: MultiChipInputProps) => {
    const id = useId()
    const [inputValue, setInputValue] = useState('')
    const [chips, setChips] = useState<string[]>(value)

    const hasError = Boolean(error)
    const hasValue = chips.length > 0 || inputValue.length > 0

    const updateChips = (newChips: string[]) => {
        setChips(newChips)
        onChange?.(newChips)
    }

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && inputValue.trim()) {
            e.preventDefault()

            if (!chips.includes(inputValue.trim())) {
                updateChips([...chips, inputValue.trim()])
            }

            setInputValue('')
        }

        if (e.key === 'Backspace' && !inputValue && chips.length > 0) {
            updateChips(chips.slice(0, -1))
        }
    }

    const removeChip = (chip: string) => {
        updateChips(chips.filter((c) => c !== chip))
    }

    console.log(value)
    return (
        <div className={`relative w-full shadow-sm bg-white rounded-lg border
          ${hasError
                ? 'border-error'
                : 'border-secondary focus-within:border-orange-500'
            }`} >

            {/* Container */}
            < div
                className={`
          ${small ? 'min-h-9' : 'min-h-11'}
          flex flex-wrap items-center gap-2
          px-3 
           ${value.length > 0 ? 'pt-4 pb-3' : 'pt-0'}
          transition-all duration-200
        `}
            >
                {/* Chips */}
                {
                    chips.map((chip) => (
                        <div
                            key={chip}
                            className="flex break-all items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-md text-sm"
                        >
                            {chip}
                            <button
                                type="button"
                                onClick={() => removeChip(chip)}
                                className="text-xs hover:text-red-500 transition"
                            >
                                <FaTimes />
                            </button>
                        </div>
                    ))
                }

                {/* Input */}
                <input
                    id={id}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="flex-1 outline-none text-sm bg-transparent peer"
                />
            </div >

            {/* Floating Label */}
            < label
                htmlFor={id}
                className={`
          absolute left-3
          transition-all duration-200
          pointer-events-none
          rounded-lg
          ${hasValue
                        ? '-top-2 bg-white text-xs text-primary px-1'
                        : 'top-1/2 -translate-y-1/2 text-sm text-gray-400'
                    }
        `}
            >
                {label}
            </label >

            {
                hasError && (
                    <p className="text-error text-xs mt-1">
                        {typeof error === 'string' ? error : 'Invalid input'}
                    </p>
                )
            }
        </div >
    )
}

export default MultiChipInput
