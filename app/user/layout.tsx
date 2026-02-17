import React from 'react'

const layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className='max-w-7xl mx-auto flex'>
            <section className='w-1/2'>
                Hello
            </section>
            <section className='w-1/2 py-20 flex justify-end'>
                {children}
            </section>
        </div>
    )
}

export default layout