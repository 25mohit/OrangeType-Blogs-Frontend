'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

const layout = ({ children }: { children: React.ReactNode }) => {
    const pathname = usePathname()

    const menuList = [
        {
            label: 'My Profile',
            href: "profile"
        },
        {
            label: 'My Blogs',
            href: "my-blogs"
        },
        {
            label: 'Change Password',
            href: "change-password"
        }
    ]
    console.log(pathname)
    return (
        <div className='flex max-w-7xl max-2xl:px-4 mx-auto rounded-lg mb-10'>
            <div className='bg-white w-full flex rounded-lg p-4 pb-6'>
                <section className='w-[15%]'>
                    <div className='flex flex-col gap-4'>
                        {
                            menuList.map((item, index) =>
                                <div className={`border-l-3 border-transparent pl-2 text-sm ${pathname.includes(item.href) ? '!border-primary' : ''}`}>
                                    <Link href={item.href} className={`${pathname === item.href ? 'text-primary' : 'text-gray-700'}`}>{item.label}</Link>
                                </div>
                            )
                        }
                    </div>
                </section>
                <section className='w-[85%]'>{children}</section>
            </div>
        </div>
    )
}

export default layout