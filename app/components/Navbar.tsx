"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Squash as Hamburger } from "hamburger-react";
import { OrangeTypeLogo } from "@/app/icons";
import { checkUserLogin } from "../lib/checkUserLogin";
import { useAppDispatch } from "../store/hooks";

const navLinks = [
    { name: "Home", href: "/" },
    { name: "About", href: "/about-us" },
    { name: "Contact", href: "/contact-us" },
];

export default function Navbar() {
    const [isOpen, setOpen] = useState(false);
    const [isUserLoggedIn, setIsUserLoggedIn] = useState(checkUserLogin())

    const dispatch = useAppDispatch()

    useEffect(() => {
        const isLoggedIn = checkUserLogin()
        setIsUserLoggedIn(isLoggedIn)
    }, [dispatch])

    console.log('isUserLoggedIn', isUserLoggedIn)
    return (
        <>
            <nav className="w-full backdrop-blur-sm max-2xl:px-4 sticky top-0 z-50 max-w-7xl mx-auto py-4 flex items-center justify-between">

                {/* Logo */}
                {/* <Link href="/" className="text-2xl font-bold">
                        <span className="text-orange-500">Orange</span>Type Blogs
                    </Link> */}
                <Link href="/" className="flex items-center cursor-pointer font-semibold gap-3 text-xl select-none">
                    <OrangeTypeLogo className="w-45 h-13" />
                    Blogs
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="text-gray-700 hover:text-orange-500 transition"
                        >
                            {link.name}
                        </Link>
                    ))}

                    <div className="flex items-center gap-2">
                        <Link
                            href="/write-a-blog"
                            className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-orange-600 transition"
                        >
                            Write a Blog
                        </Link>
                        {
                            isUserLoggedIn ? (
                                <Link
                                    href="/user/profile"
                                    className="bg-gray-200 text-gray-700 px-5 py-2 rounded-lg hover:bg-gray-300 transition"
                                >
                                    Profile
                                </Link>
                            ) : (
                                <Link
                                    href="/user/sign-in"
                                    className="bg-gray-200 text-gray-700 px-5 py-2 rounded-lg hover:bg-gray-300 transition"
                                >
                                    Login
                                </Link>
                            )
                        }
                    </div>
                </div>

                {/* Mobile Hamburger */}
                <div className="md:hidden">
                    <Hamburger toggled={isOpen} toggle={setOpen} size={22} />
                </div>

            </nav>

            {/* Mobile Sidebar */}
            <div
                className={`fixed top-[75px] right-0 h-[calc(100vh-80px)] rounded-l-lg w-[280px] bg-white shadow-lg z-50 transform transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"
                    } md:hidden`}
            >
                <div className="p-6 flex flex-col gap-6">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className="text-lg text-gray-700 hover:text-orange-500"
                        >
                            {link.name}
                        </Link>
                    ))}

                    <Link
                        href="/write-a-blog"
                        onClick={() => setOpen(false)}
                        className="bg-primary text-white px-4 py-2 rounded-lg text-center"
                    >
                        Write a Blog
                    </Link>
                </div>
            </div>

            {/* Overlay */}
            {isOpen && (
                <div
                    onClick={() => setOpen(false)}
                    className="fixed inset-0 bg-black/40 z-40 md:hidden"
                />
            )}
        </>
    );
}
