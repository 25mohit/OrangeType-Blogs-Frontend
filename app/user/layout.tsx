'use client'
import React from 'react'
import Lottie from 'lottie-react'
import PenTyping from '@/app/icons/Lottie/PenTyping.json'

const layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className='max-w-7xl mx-auto flex'>
            <section className='w-1/2 h-fit my-auto'>
                <h1 className='text-4xl mb-6 leading-11 text-primary font-semibold'>Welcome Back to OrangeType Blogs</h1>
                <div className='flex justify-center'>
                    <Lottie className='w-50' animationData={PenTyping} loop={true} />
                </div>
                <ul className='list-disc list-inside leading-9'>
                    <li>Where Typing Meets Productivity</li>
                    <li>Sharpen Your Skills. Share Your Knowledge.</li>
                    <li>Join 5,000+ learners improving daily</li>
                    <li>Level Up Your Typing & Writing Skills</li>
                </ul>
            </section>
            <section className='w-1/2 py-20 flex justify-end'>
                {children}
            </section>
        </div>
    )
}

export default layout