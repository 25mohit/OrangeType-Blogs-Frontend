import React from 'react'
import AboutUsUI from './component/AboutUsUI'
import { Metadata } from 'next';


export const metadata: Metadata = {
    title: "About OrangeType Blogs | Typing Speed & Productivity Platform",

    description:
        "Learn about OrangeType Blogs, a structured platform focused on improving typing speed, touch typing skills, accuracy, and digital productivity through expert guides and tutorials.",

    alternates: {
        canonical: "https://blogs.orangetype.in/about-us",
    },

    openGraph: {
        title: "About OrangeType Blogs - Typing Improvement Platform",
        description:
            "Discover the mission behind OrangeType Blogs and how we help learners, professionals, and writers improve typing speed and productivity.",
        url: "https://blogs.orangetype.in/about-us",
        siteName: "OrangeType Blogs",
        images: [
            {
                url: "https://blogs.orangetype.in/og-about.png",
                width: 1200,
                height: 630,
                alt: "About OrangeType Blogs - Typing & Productivity Platform",
            },
        ],
        type: "website",
    },

    twitter: {
        card: "summary_large_image",
        title: "About OrangeType Blogs",
        description:
            "Explore the mission and vision of OrangeType Blogs, built to help you improve typing speed and productivity.",
        images: ["https://blogs.orangetype.in/og-about.png"],
    },
};

const page = () => {
    return (
        <AboutUsUI />
    )
}

export default page