import Image from "next/image";
import { FaSearch, FaUser } from "react-icons/fa";
import LatestBlogs from "./components/Utils/LatestBlogs";
import MostPopularBlogs from "./components/Utils/MostPopularBlogs";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Typing Improvement Blogs & Guides | OrangeType Blogs",

  description:
    "Explore expert guides on improving typing speed, mastering touch typing, increasing accuracy, and boosting productivity. Read structured tutorials and practical tips on OrangeType Blogs.",

  alternates: {
    canonical: "https://blogs.orangetype.in/",
  },

  openGraph: {
    title: "Typing Speed Improvement Blogs - OrangeType",
    description:
      "Learn how to improve typing speed, accuracy, and productivity with structured tutorials and practical typing guides on OrangeType Blogs.",
    url: "https://blogs.orangetype.in/",
    siteName: "OrangeType Blogs",
    images: [
      {
        url: "https://blogs.orangetype.in/og-image.png",
        width: 1200,
        height: 630,
        alt: "OrangeType Blogs - Typing Speed & Productivity Guides",
      },
    ],
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Typing Speed & Productivity Blogs | OrangeType",
    description:
      "Master touch typing, improve typing speed, and boost productivity with structured guides from OrangeType Blogs.",
    images: ["https://blogs.orangetype.in/og-image.png"],
  },
};

export default function Home() {
  return (
    <div>

      {/* Hero */}
      <section className="max-w-3xl mx-auto py-20 max-sm:py-10 px-4 flex flex-col gap-4 items-center justify-center">
        <h1 className="text-4xl font-bold text-center">Explore our Latest Blogs</h1>
        <p className="text-center">Read, Learn, and Get Inspired by Our Community of Writers</p>
        <div className="border bg-white flex border-gray-200 w-full rounded-lg overflow-hidden">
          <input type="text" placeholder="Search for a blog.." className="w-full pl-4 p-2 rounded-lg outline-none" />
          <button className="bg-primary cursor-pointer text-white px-4 py-2"><FaSearch className="text-white" /></button>

        </div>
      </section>

      {/* Blogs */}
      <section className="max-w-7xl mx-auto p-4 bg-white flex flex-col gap-6">
        <h1 className="text-2xl text-heading font-semibold border-b border-primary border-b-2 pb-1 w-fit">Featured Blogs</h1>
        <div className="flex max-md:flex-col gap-4">
          <div style={{ backgroundImage: "url('/hero.jpg')", backgroundSize: "cover", backgroundPosition: "center" }} className="w-3/4 max-md:w-full gap-25 max-sm:gap-10 text-white p-4 border border-gray-200 rounded-lg flex flex-col justify-between">
            <div className="w-1/2 max-sm:w-full rounded-lg" >
              {/* <Image src="/hero.jpg" alt="Blog 1" width={500} height={500} /> */}
              <h1 className="text-2xl font-bold mb-3">How to Improve Your Typing Speed in 7 Days</h1>
              <p>Boost your typing skills with these expert tips and tricks.</p>
            </div>
            <div className="flex text-white items-center justify-between max-sm:flex-col max-sm:gap-2">
              <div className="flex items-center max-sm:w-full gap-2 text-sm">
                <span className="flex items-center gap-2">
                  <FaUser className="text-primary" />
                  <p >John Doe</p>
                </span> -
                <span>April 1, 2026</span> -
                <span>10 min read</span>
              </div>
              <button className="bg-primary cursor-pointer text-white px-4 py-2 rounded-lg">Read More</button>
            </div>
          </div>
          <div className="w-1/4 max-md:w-full flex flex-col gap-4">
            <div className="bg-secondary h-1/2 text-white px-4 py-2 rounded-lg">

            </div>
            <div className="bg-secondary h-1/2 text-white px-4 py-2 rounded-lg">

            </div>
          </div>
        </div>
      </section>

      {/* Latest Blogs */}
      <LatestBlogs />

      {/* Most Popular Blogs */}
      <MostPopularBlogs />

      {/* Write a Blog */}
      <div className="w-full flex justify-center px-4 my-6">
        <div className="w-full max-w-4xl bg-gradient-to-r from-orange-400 to-orange-600 rounded-lg shadow-lg py-10 px-6 text-center">
          <h2 className="text-white text-2xl md:text-3xl font-semibold">
            Start Writing Today!
          </h2>

          <p className="text-orange-100 mt-2 text-sm md:text-base">
            Join our community and share your ideas with the world.
          </p>

          <button className="mt-6 bg-primary cursor-pointer hover:bg-orange-700 text-white px-6 py-2 rounded-md shadow-md transition duration-300">
            Write a Blog
          </button>
        </div>
      </div>

    </div>
  );
}
