'use client'
import Link from 'next/link'
import React, { useState } from 'react'
import MenTyping from '@/app/icons/Lottie/MenTyping.json'
import Lottie from 'lottie-react'
import Input from '@/app/components/Utils/Form/Input'

const LoginUI = () => {
    const [form, setForm] = useState({
        email: '',
        password: ''
    })
    return (
        <div className='flex flex-col shadow-lg gap-4 max-md:min-w-full min-w-3/4 items-center bg-white p-6 rounded-lg'>
            <div className='text-center'>
                <h1 className='text-2xl text-heading font-bold'>Welcome back!</h1>
                <p>Log in to your account</p>
            </div>
            <Lottie className='w-80' animationData={MenTyping} loop={true} />
            <div className='flex w-full flex-col gap-4'>
                <Input onChange={(e) => setForm({ ...form, email: e.target.value })} value={form.email} label="Email" type="email" />
                <Input onChange={(e) => setForm({ ...form, password: e.target.value })} value={form.password} label="Password" type="password" />
                <button className='bg-primary text-white p-2 rounded-lg cursor-pointer hover:bg-orange-600 transition duration-300'>Login</button>
            </div>
            <span className='text-sm text-gray-500 my-4'>Don't have an account? <Link href="/user/sign-up" className='text-primary hover:underline transition duration-300'>Sign up</Link></span>
        </div>
    )
}

export default LoginUI