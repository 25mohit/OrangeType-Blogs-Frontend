'use client'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import MenTyping from '@/app/icons/Lottie/MenTyping.json'
import Lottie from 'lottie-react'
import Input from '@/app/components/Utils/Form/Input'
import { Upload, Image, message } from 'antd'
import type { UploadFile, UploadProps } from 'antd'
import { FaUpload } from 'react-icons/fa'
import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { clearAuthError, signUp } from '@/app/store/features/auth/authSlice'
import type { RootState } from '@/app/store/store'
import { useRouter } from 'next/navigation'

const SignupUI = () => {

    const [fileList, setFileList] = useState<UploadFile[]>([])
    const [previewOpen, setPreviewOpen] = useState(false)
    const [previewImage, setPreviewImage] = useState('')
    const [form, setForm] = useState({
        name: '',
        email: '',
        mobile: '',
        password: '',
        confirmPassword: '',
    })
    const [localError, setLocalError] = useState<string | null>(null)
    const dispatch = useAppDispatch()
    const { status, error, user } = useAppSelector((state: RootState) => state.auth)

    const [messageApi] = message.useMessage();
    const router = useRouter()

    console.log('user', user, status)

    useEffect(() => {
        if (status === 'succeeded' && user && Object.keys(user).length > 0) {
            messageApi.success(user.message)
            setForm({
                name: '',
                email: '',
                mobile: '',
                password: '',
                confirmPassword: '',
            })
            setFileList([])
            router.push('/user/sign-in')
        }
    }, [status, user])
    const beforeUpload: UploadProps['beforeUpload'] = (file) => {
        const reader = new FileReader()

        reader.onload = () => {
            const base64 = reader.result as string

            setFileList([
                {
                    uid: file.uid,
                    name: file.name,
                    status: 'done',
                    thumbUrl: base64, // 👈 THIS FIXES THUMBNAIL
                    originFileObj: file,
                },
            ])

            setPreviewImage(base64)
        }

        reader.readAsDataURL(file)
        return false
    }

    const handlePreview = () => {
        setPreviewOpen(true)
    }

    const handleChange = (key: keyof typeof form, value: string) => {
        setForm((prev) => ({ ...prev, [key]: value }))
        if (error) dispatch(clearAuthError())
        if (localError) setLocalError(null)
    }

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (form.password !== form.confirmPassword) {
            setLocalError('Passwords do not match')
            return
        }

        const avatar = (fileList[0]?.originFileObj as File | undefined) ?? null
        console.log('form', form)
        dispatch(
            signUp({
                ...form,
                profileImage: avatar,
            })
        )
    }

    const isLoading = status === 'loading'

    return (
        <div className='flex flex-col shadow-lg gap-4 min-w-3/4 max-md:min-w-full items-center bg-white p-6 rounded-lg'>

            <div className='text-center'>
                <h1 className='text-2xl text-heading font-bold'>Create an account</h1>
                <p>Create an account to get started</p>
            </div>

            <Lottie className='w-80' animationData={MenTyping} loop />

            {/* 🔥 Preview Modal */}
            <Image
                style={{ display: 'none' }}
                preview={{
                    visible: previewOpen,
                    src: previewImage,
                    onVisibleChange: (value) => setPreviewOpen(value),
                }}
            />

            <form onSubmit={handleSubmit} className='flex w-full flex-col gap-4'>
                <div className='flex items-center gap-4'>
                    <Upload
                        listType="picture-circle"
                        fileList={fileList}
                        beforeUpload={beforeUpload}
                        onPreview={handlePreview}
                        onChange={({ fileList }) => setFileList(fileList)}
                        maxCount={1}
                        disabled={isLoading}
                    >
                        {fileList.length >= 1 ? null : (
                            <div className='flex flex-col items-center justify-center'>
                                <FaUpload />
                                <div style={{ marginTop: 8 }}>Upload Profile Picture</div>
                            </div>
                        )}
                    </Upload>
                    <Input
                        className='w-full'
                        label="Name"
                        type="text"
                        placeholder='Name'
                        value={form.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        disabled={isLoading}
                    />
                </div>
                <Input
                    label="Email"
                    type="email"
                    placeholder='Email'
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    disabled={isLoading}
                />
                <Input
                    label="Mobile"
                    type="text"
                    placeholder='Mobile'
                    value={form.mobile}
                    onChange={(e) => handleChange('mobile', e.target.value)}
                    disabled={isLoading}
                />
                <Input
                    label="Password"
                    type="password"
                    placeholder='Password'
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    disabled={isLoading}
                />
                <Input
                    label="Confirm Password"
                    type="password"
                    placeholder='Confirm Password'
                    value={form.confirmPassword}
                    onChange={(e) => handleChange('confirmPassword', e.target.value)}
                    disabled={isLoading}
                />
                {(localError || error) && (
                    <p className='text-sm text-red-500'>{localError ?? error}</p>
                )}
                <button
                    type="submit"
                    disabled={isLoading}
                    className='bg-primary text-white p-2 rounded-lg hover:bg-orange-600 transition disabled:opacity-60 disabled:cursor-not-allowed'
                >
                    {isLoading ? 'Creating account...' : 'Sign up'}
                </button>
            </form>

            <span className='text-sm text-gray-500 my-4'>
                Don't have an account?{' '}
                <Link href="/user/sign-in" className='text-primary hover:underline'>
                    Sign in
                </Link>
            </span>

        </div>
    )
}

export default SignupUI
