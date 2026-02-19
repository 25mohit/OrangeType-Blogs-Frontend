'use client'
import Button from '@/app/components/Utils/Form/Button'
import Input from '@/app/components/Utils/Form/Input'
import React from 'react'

const page = () => {
    return (
        <div className='w-1/2 flex flex-col gap-6'>
            <h1 className="text-2xl text-heading font-semibold border-b border-primary border-b-2 pb-1 w-fit">My Profile</h1>
            <form action="" className='flex flex-col gap-4'>
                <Input label='Username' />
                <Input label='Email' />
                <Input label='Mobile Number' />
                <Button label='Update' onClick={() => { }} />
            </form>
        </div>
    )
}

export default page