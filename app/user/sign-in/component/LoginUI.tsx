'use client'
import Link from 'next/link'
import React from 'react'
import MenTyping from '@/app/icons/Lottie/MenTyping.json'
import Lottie from 'lottie-react'

const LoginUI = () => {
    return (
        <div className='flex flex-col shadow-lg gap-4 min-w-3/4 items-center bg-white p-6 rounded-lg'>
            <div className='text-center'>
                <h1 className='text-2xl text-heading font-bold'>Welcome back!</h1>
                <p>Log in to your account</p>
            </div>
            <Lottie className='w-80' animationData={MenTyping} loop={true} />
            <div className='flex w-full flex-col gap-4'>
                <input className='p-2 rounded-lg border border-gray-200 outline-none focus:border-primary transition duration-300' type="email" placeholder='Email' />
                <input className='p-2 rounded-lg border border-gray-200 outline-none focus:border-primary transition duration-300' type="password" placeholder='Password' />
                <button className='bg-primary text-white p-2 rounded-lg cursor-pointer hover:bg-orange-600 transition duration-300'>Login</button>
            </div>
            <span className='text-sm text-gray-500 my-4'>Don't have an account? <Link href="/user/sign-up" className='text-primary hover:underline transition duration-300'>Sign up</Link></span>
        </div>
    )
}

export default LoginUI