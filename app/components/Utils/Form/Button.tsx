import React from 'react'

const Button = ({ label, onClick, outlined = false, small = false }: { label: string, onClick: () => void, outlined?: boolean, small?: boolean }) => {
    return (
        <button className={`${small ? 'h-9' : 'h-11'} ${outlined ? 'bg-transparent border border-primary hover:bg-primary/10 transition-all duration-300 active:scale-95 cursor-pointer text-primary px-3 py-1 text-sm rounded-md' : 'bg-primary hover:bg-primary/80 transition-all duration-300 active:scale-95 cursor-pointer text-white px-3 py-1 text-sm rounded-md'}`} onClick={onClick}>{label}</button>
    )
}

export default Button