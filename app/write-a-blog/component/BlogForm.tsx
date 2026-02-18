'use client'
import Input from '@/app/components/Utils/Form/Input'
import { Image } from 'antd'
import React, { useRef, useState } from 'react'
import { FaTrash, FaUpload } from 'react-icons/fa'
import ContentForm from './ContentForm'
import Button from '@/app/components/Utils/Form/Button'
import MultiChipInput from '@/app/components/Utils/Form/MultiInput'

const BlogForm = () => {
    const [image, setImage] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [tags, setTags] = useState<string[]>([])

    const fileInputRef = useRef<HTMLInputElement | null>(null)

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setImage(file)
        setPreview(URL.createObjectURL(file))
    }

    const handleRemoveImage = () => {
        setImage(null)
        setPreview(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    return (
        <section className='p-4 rounded-lg bg-white flex flex-col gap-4 mt-6 mb-8'>
            <h2 className='text-2xl font-bold text-heading'>Write a Blog</h2>
            <div className='flex gap-4 max-md:flex-col'>
                <Input className='w-1/2 max-md:w-full' label="Blog Title" type="text" />
                <Input className='w-1/2 max-md:w-full' label="Short Description" type="text" />
            </div>

            {/* Upload Image */}
            <div className='flex flex-col gap-3'>
                <h3 className='text-lg font-semibold text-heading'>
                    Featured Image
                </h3>

                {!preview ? (
                    <>
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className='border-2 border-dashed border-gray-300 rounded-lg h-48 flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition duration-300'
                        >
                            <FaUpload className='text-3xl text-gray-300 mb-2' />
                            <p className='text-sm text-gray-400'>
                                Click to upload image
                            </p>
                            <p className='text-xs text-gray-400'>
                                JPG, PNG, WEBP supported
                            </p>
                        </div>
                        <p className='text-xs text-gray-400 leading-none'>(1200x600px recommended)</p>
                    </>
                ) : (
                    <div className='w-full'>
                        <div className='relative w-fit'>
                            <Image
                                src={preview}
                                alt="Preview"
                                className='object-cover w-fit rounded-lg w-full border border-gray-300 rounded-lg'
                            />
                            <button
                                type="button"
                                onClick={handleRemoveImage}
                                className='absolute cursor-pointer top-3 right-3 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition'
                            >
                                <FaTrash size={14} />
                            </button>
                        </div>
                    </div>
                )}

                <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    className='hidden'
                />
            </div>

            <div className='flex gap-4'>
                <div className='w-full flex flex-col gap-4'>
                    <div className='flex flex-col gap-4'>
                        <h3 className='text-lg font-bold text-heading'>Blog Content</h3>
                        <ContentForm />
                    </div>
                    <footer className='flex gap-2'>
                        <Button outlined label='Save as Draft' onClick={() => { }} />
                        <Button label='Submit for Review' onClick={() => { }} />
                        <Button outlined label='View' onClick={() => { }} />
                    </footer>
                </div>
                {/* <div className='w-1/4 bg-secondary h-fit p-3 rounded-lg flex flex-col gap-4'>
                    <h3 className='text-lg font-bold text-heading leading-none'>SEO Settings</h3>
                    <div className='flex flex-col gap-4'>
                        <Input label="Meta Title" type="text" />
                        <Input label="Meta Description" type="text" />
                        <MultiChipInput
                            label="Enter tags"
                            value={tags}
                            onChange={setTags}
                        />
                        <Input label="Canonical URL" type="text" />
                    </div>
                </div> */}
            </div>
        </section>
    )
}

export default BlogForm