'use client'
import Button from '@/app/components/Utils/Form/Button'
import Input from '@/app/components/Utils/Form/Input'
import React from 'react'

const page = () => {
  return (
    <div className='w-1/2'>
        <form action="" className='flex flex-col gap-4'>
            <Input label='Old Password'/>
            <Input label='New Password'/>
            <Input label='Confirm Password'/>
            <Button label='Update' onClick={() => {}}/>
        </form>
    </div>
  )
}

export default page