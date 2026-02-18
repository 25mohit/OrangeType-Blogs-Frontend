import React from 'react'

const layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className='max-w-7xl mx-auto flex'>
            <section className='w-1/2 h-fit my-auto'>
                <h1 className='text-4xl mb-4 leading-11 text-primary font-semibold'>Welcome Back to OrangeType Blogs</h1>
                <div className='flex flex-col gap-2 text-heading'>
                    <p className='text-lg'>Where Typing Meets Productivity</p>
                    <p className='text-lg'>Sharpen Your Skills. Share Your Knowledge.</p>
                    <p className='text-lg'>Join 5,000+ learners improving daily</p>
                    <p className='text-lg'>Level Up Your Typing & Writing Skills</p>
                </div>
            </section>
            <section className='w-1/2 py-20 flex justify-end'>
                {children}
            </section>
        </div>
    )
}

export default layout