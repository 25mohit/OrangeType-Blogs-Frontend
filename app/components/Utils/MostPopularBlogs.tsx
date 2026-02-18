import Image from 'next/image'
import React from 'react'
import { FaUser } from 'react-icons/fa'

const MostPopularBlogs = () => {
    return (
        <section className="max-w-7xl mx-auto p-4 bg-white flex flex-col gap-6">
            <h1 className="text-2xl text-heading font-semibold border-b border-primary border-b-2 pb-1 w-fit">Popular Blogs</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                <div className="flex flex-col gap-3">
                    <Image className="rounded-lg" src="/hero.jpg" alt="Blog 1" width={500} height={300} />
                    <h2 className="text-lg font-semibold text-heading">Mastering the Art of Typing and Speed</h2>
                    <div className="flex items-center gap-2 text-sm">
                        <FaUser />
                        <span>John Doe</span>
                        <span>April 1, 2026</span>
                    </div>
                </div>
                <div className="flex flex-col gap-3">
                    <Image className="rounded-lg" src="/hero.jpg" alt="Blog 1" width={500} height={300} />
                    <h2 className="text-lg font-semibold text-heading">Mastering the Art of Typing and Speed</h2>
                    <div className="flex items-center gap-2 text-sm">
                        <FaUser />
                        <span>John Doe</span>
                        <span>April 1, 2026</span>
                    </div>
                </div>
                <div className="flex flex-col gap-3">
                    <Image className="rounded-lg" src="/hero.jpg" alt="Blog 1" width={500} height={300} />
                    <h2 className="text-lg font-semibold text-heading">Mastering the Art of Typing and Speed</h2>
                    <div className="flex items-center gap-2 text-sm">
                        <FaUser />
                        <span>John Doe</span>
                        <span>April 1, 2026</span>
                    </div>
                </div>
                <div className="flex flex-col gap-3">
                    <Image className="rounded-lg" src="/hero.jpg" alt="Blog 1" width={500} height={300} />
                    <h2 className="text-lg font-semibold text-heading">Mastering the Art of Typing and Speed</h2>
                    <div className="flex items-center gap-2 text-sm">
                        <FaUser />
                        <span>John Doe</span>
                        <span>April 1, 2026</span>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default MostPopularBlogs