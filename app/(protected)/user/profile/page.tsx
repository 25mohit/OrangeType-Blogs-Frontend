'use client'
import Button from '@/app/components/Utils/Form/Button'
import Input from '@/app/components/Utils/Form/Input'
import { Radio } from 'antd'
import { useRouter } from 'next/navigation'
import React from 'react'

const page = () => {
    const router = useRouter()

    const handleLogout = () => {
        localStorage.removeItem('token')
        router.push('/')
        setTimeout(() => {
            window.location.reload()
        }, 500)
    }

    return (
        <div className='w-1/2 flex flex-col gap-6'>
            <h1 className="text-2xl text-heading font-semibold border-b border-primary border-b-2 pb-1 w-fit">My Profile</h1>
            <form action="" className='flex flex-col gap-4'>
                <Input label='Username' />
                <Input label='Email' />
                <Input label='Mobile Number' />
                <Button label='Update' onClick={() => { }} />
            </form>

            <div>
                <h1 className="text-2xl text-heading font-semibold border-b border-primary border-b-2 pb-1 w-fit">Blogs</h1>
                <div className='my-3'>
                    <Radio.Group value="draft">
                        <Radio.Button value="draft">Draft</Radio.Button>
                        <Radio.Button value="scheduled">Scheduled</Radio.Button>
                    </Radio.Group>
                </div>
            </div>
            <Button small outlined label='Logout' onClick={handleLogout} />
        </div>
    )
}

export default page