'use client'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import MenTyping from '@/app/icons/Lottie/MenTyping.json'
import Lottie from 'lottie-react'
import Input from '@/app/components/Utils/Form/Input'
import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { clearAuthError, signIn } from '@/app/store/features/auth/authSlice'
import type { RootState } from '@/app/store/store'
import { useRouter } from 'next/navigation'
import { message } from 'antd'

const LoginUI = () => {
    const [form, setForm] = useState({
        email: '',
        password: ''
    })
    const dispatch = useAppDispatch()
    const { status, error, user } = useAppSelector((state: RootState) => state.auth)

    const [messageApi] = message.useMessage();
    const router = useRouter()

    useEffect(() => {
        if (status === 'succeeded' && user && Object.keys(user).length > 0) {
            messageApi.success(user.message)
            localStorage.setItem('token', user.token ?? '')
            router.push('/')
            setTimeout(() => {
                window.location.reload()
            }, 500)
        }
    }, [status, user])

    const handleChange = (key: 'email' | 'password', value: string) => {
        setForm((prev) => ({ ...prev, [key]: value }))
        if (error) dispatch(clearAuthError())
    }

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        dispatch(signIn({ email: form.email, password: form.password }))
    }

    const isLoading = status === 'loading'

    return (
        <div className='flex flex-col shadow-lg gap-4 max-md:min-w-full min-w-3/4 items-center bg-white p-6 rounded-lg'>
            <div className='text-center'>
                <h1 className='text-2xl text-heading font-bold'>Welcome back!</h1>
                <p>Log in to your account</p>
            </div>
            <Lottie className='w-80' animationData={MenTyping} loop={true} />
            <form onSubmit={handleSubmit} className='flex w-full flex-col gap-4'>
                <Input
                    onChange={(e) => handleChange('email', e.target.value)}
                    value={form.email}
                    label="Email"
                    type="email"
                    disabled={isLoading}
                />
                <Input
                    onChange={(e) => handleChange('password', e.target.value)}
                    value={form.password}
                    label="Password"
                    type="password"
                    disabled={isLoading}
                />
                {error && <p className='text-sm text-red-500'>{error}</p>}
                <button
                    type="submit"
                    disabled={isLoading}
                    className='bg-primary text-white p-2 rounded-lg cursor-pointer hover:bg-orange-600 transition duration-300 disabled:opacity-60 disabled:cursor-not-allowed'
                >
                    {isLoading ? 'Logging in...' : 'Login'}
                </button>
            </form>
            <span className='text-sm text-gray-500 my-4'>Don't have an account? <Link href="/user/sign-up" className='text-primary hover:underline transition duration-300'>Sign up</Link></span>
        </div>
    )
}

export default LoginUI