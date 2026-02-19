'use client'
import Link from 'next/link'
import React, { useState } from 'react'
import MenTyping from '@/app/icons/Lottie/MenTyping.json'
import Lottie from 'lottie-react'
import Input from '@/app/components/Utils/Form/Input'
import { Upload, Image } from 'antd'
import type { UploadFile, UploadProps } from 'antd'
import { FaUpload } from 'react-icons/fa'

const SignupUI = () => {

    const [fileList, setFileList] = useState<UploadFile[]>([])
    const [previewOpen, setPreviewOpen] = useState(false)
    const [previewImage, setPreviewImage] = useState('')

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

            <div className='flex w-full flex-col gap-4'>
                <div className='flex items-center gap-4'>
                    <Upload
                        listType="picture-circle"
                        fileList={fileList}
                        beforeUpload={beforeUpload}
                        onPreview={handlePreview}
                        onChange={({ fileList }) => setFileList(fileList)}
                        maxCount={1}
                    >
                        {fileList.length >= 1 ? null : (
                            <div className='flex flex-col items-center justify-center'>
                                <FaUpload />
                                <div style={{ marginTop: 8 }}>Upload Profile Picture</div>
                            </div>
                        )}
                    </Upload>
                    <Input className='w-full' label="Name" type="text" placeholder='Name' />
                </div>
                <Input label="Email" type="email" placeholder='Email' />
                <Input label="Mobile" type="text" placeholder='Mobile' />
                <Input label="Password" type="password" placeholder='Password' />
                <Input label="Confirm Password" type="password" placeholder='Confirm Password' />
                <button className='bg-primary text-white p-2 rounded-lg hover:bg-orange-600 transition'>
                    Sign up
                </button>
            </div>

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
