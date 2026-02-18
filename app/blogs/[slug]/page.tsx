import moment from 'moment';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import React from 'react'
import { FaUser } from 'react-icons/fa';
import CommentSection from './component/CommentSection';

interface Blog {
    _id: string;
    title: string;
    content: string;
    featuredImage: string;
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string[];
    canonicalUrl: string;
    createdAt: string;
    author: {
        name: string;
        profileImage: string;
    };
}

async function getBlog(slug: string): Promise<Blog | null> {
    try {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/blogs/${slug}`,
            { cache: "no-store" } // always fresh
        );

        if (!res.ok) return null;

        return res.json();
    } catch {
        return null;
    }
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const blog = await getBlog(slug);

    if (!blog) return {};

    return {
        title: blog.metaTitle || blog.title,
        description: blog.metaDescription,
        // ✅ Keywords from blog
        keywords: blog.metaKeywords?.length
            ? blog.metaKeywords
            : blog.title.split(" "),
        alternates: {
            canonical: blog.canonicalUrl,
        },
        openGraph: {
            title: blog.title,
            description: blog.metaDescription,
            images: [blog.featuredImage],
        },
    };
}

const page = async ({ params }: { params: Promise<{ slug: string }> }) => {
    const { slug } = await params;   // 👈 unwrap promise

    const blog = await getBlog(slug);

    if (!blog) return notFound();

    console.log(blog);
    return (
        <div className="max-w-7xl mx-auto max-2xl:px-4 flex flex-col gap-8 mb-6">

            <nav className='mt-6'>
                <h1 className='text-4xl font-bold text-heading mb-3'>{blog.title}</h1>
                <div className='flex items-center gap-2 text-sm'>
                    <FaUser />
                    <span>by <b className='text-heading'>{blog.author.name}</b></span> -
                    <span>{moment(blog.createdAt).format('DD MMM YYYY')}</span>-
                    <span>10 min read</span>
                </div>
            </nav>

            <section className='bg-white p-4 rounded-lg'>
                <div className='flex flex-col gap-2'>
                    <img src="/hero.jpg" alt={blog.title} className='w-full h-100 object-cover mb-4 rounded-lg' />
                    <div className="leading-9" dangerouslySetInnerHTML={{ __html: blog.content }}></div>
                </div>
                {/* <div className='w-1/4'></div> */}
            </section>

            {/* Comments Section */}
            <CommentSection />
        </div>
    )
}

export default page