'use client'
import Link from 'next/link'
import React from 'react'
import MenTyping from '@/app/icons/Lottie/MenTyping.json'
import Lottie from 'lottie-react'

const SignupUI = () => {
    return (
        <div className='flex flex-col shadow-lg gap-4 min-w-3/4 items-center bg-white p-6 rounded-lg'>
            <div className='text-center'>
                <h1 className='text-2xl text-heading font-bold'>Create an account</h1>
                <p>Create an account to get started</p>
            </div>
            <Lottie className='w-80' animationData={MenTyping} loop={true} />
            <div className='flex w-full flex-col gap-4'>
                <input className='p-2 rounded-lg border border-gray-200 outline-none focus:border-primary transition duration-300' type="text" placeholder='Name' />
                <input className='p-2 rounded-lg border border-gray-200 outline-none focus:border-primary transition duration-300' type="email" placeholder='Email' />
                <input className='p-2 rounded-lg border border-gray-200 outline-none focus:border-primary transition duration-300' type="text" placeholder='Mobile' />
                <input className='p-2 rounded-lg border border-gray-200 outline-none focus:border-primary transition duration-300' type="password" placeholder='Password' />
                <input className='p-2 rounded-lg border border-gray-200 outline-none focus:border-primary transition duration-300' type="password" placeholder='Confirm Password' />
                <button className='bg-primary text-white p-2 rounded-lg cursor-pointer hover:bg-orange-600 transition duration-300'>Sign up</button>
            </div>
            <span className='text-sm text-gray-500 my-4'>Don't have an account? <Link href="/user/sign-in" className='text-primary hover:underline transition duration-300'>Sign in</Link></span>
        </div>
    )
}

export default SignupUI