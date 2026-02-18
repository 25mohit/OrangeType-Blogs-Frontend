'use client'
import Lottie from "lottie-react";
import Image from "next/image";
import PeopleGroup from '@/app/icons/Lottie/PeopleGroup.json'

export default function AboutUsUI() {
    return (
        <div className="bg-[#f5f6f8] max-w-7xl  max-2xl:px-4 mx-auto my-10">


            {/* Page Title */}
            <h1 className="text-4xl font-bold text-heading text-center">
                About Us
            </h1>

            <div className="flex flex-col gap-8 max-sm:gap-5">
                {/* Hero Illustration */}
                <div className="flex justify-center">
                    <Lottie className="w-180" animationData={PeopleGroup} loop={true} />
                </div>

                {/* Intro Section */}
                <div className="text-center max-w-3xl mx-auto">
                    <h2 className="text-2xl text-heading font-semibold mb-4">
                        Welcome to OrangeType Blogs!
                    </h2>
                    <p className="text-gray-600  leading-9">
                        At OrangeType Blogs, we’re passionate about helping you improve your typing skills.
                        Whether you're a beginner looking to boost your typing speed or a professional aiming
                        to enhance productivity, we’ve got tips, tutorials, and resources tailored just for you.
                    </p>
                </div>


                {/* What We Publish */}
                <div className="bg-white rounded-xl p-8 max-sm:p-5 shadow-sm">
                    <h2 className="text-2xl font-semibold mb-6 text-primary">
                        📚 What You’ll Find Here
                    </h2>

                    <ul className="text-gray-600 list-disc list-inside leading-9">
                        <li>Step-by-step typing improvement guides</li>
                        <li>Touch typing tutorials for beginners</li>
                        <li>Advanced speed-building strategies</li>
                        <li>Productivity tips for writers and developers</li>
                        <li>Keyboard shortcut mastery</li>
                        <li>Typing software reviews & recommendations</li>
                    </ul>
                </div>

                {/* Our Values */}
                <div className="grid md:grid-cols-3 gap-6">

                    <div className="bg-white p-6 max-sm:p-5 max-sm:p-5 rounded-xl shadow-sm">
                        <h2 className="text-2xl font-semibold mb-6 text-primary">
                            🔍 Clarity
                        </h2>
                        <p className="text-gray-600 leading-9">
                            Every article is structured clearly so readers can take action
                            immediately without confusion.
                        </p>
                    </div>

                    <div className="bg-white p-6 max-sm:p-5 rounded-xl shadow-sm">
                        <h2 className="text-2xl font-semibold mb-6 text-primary">
                            📈 Growth
                        </h2>
                        <p className="text-gray-600 leading-9">
                            We focus on measurable improvement, not vague advice.
                            Progress tracking and consistency are key.
                        </p>
                    </div>

                    <div className="bg-white p-6 max-sm:p-5 rounded-xl shadow-sm">
                        <h2 className="text-2xl font-semibold mb-6 text-primary">
                            🤝 Community
                        </h2>
                        <p className="text-gray-600 leading-9">
                            We encourage writers and learners to share insights,
                            experiences, and strategies through our blogging system.
                        </p>
                    </div>

                </div>

                {/* How It Works */}
                <div className="bg-white rounded-xl p-8 max-sm:p-5 shadow-sm">
                    <h2 className="text-2xl font-semibold mb-4 text-primary">
                        ⚙️ How OrangeType Blogs Works
                    </h2>

                    <div className="space-y-4 text-gray-600  leading-9">
                        <p>
                            Writers can register, create structured blogs, and submit them
                            for review. Each article goes through a moderation process to
                            ensure quality and accuracy before publication.
                        </p>
                        <p>
                            Approved blogs are SEO optimized, structured for readability,
                            and made easily discoverable for learners worldwide.
                        </p>
                    </div>
                </div>

                {/* Why We Exist */}
                <div className="bg-white rounded-xl p-8 max-sm:p-5 shadow-sm">
                    <h2 className="text-2xl font-semibold mb-4 text-primary">
                        🚀 Why OrangeType Exists
                    </h2>
                    <p className="text-gray-600  leading-9 mb-4">
                        In today's digital world, typing speed and accuracy directly impact
                        productivity, learning efficiency, and professional growth.
                        However, structured and reliable content around typing improvement
                        is scattered and inconsistent.
                    </p>
                    <p className="text-gray-600  leading-9">
                        OrangeType Blogs was created to centralize high-quality,
                        practical, and research-backed typing content — making it easier
                        for anyone to improve consistently.
                    </p>
                </div>

                {/* Mission Section */}
                <div className="bg-white rounded-xl p-8 max-sm:p-5 shadow-sm">
                    <h3 className="text-xl font-semibold mb-4 text-primary">
                        🎯 Our Mission
                    </h3>
                    <p className="text-gray-600  leading-9">
                        Our mission is to empower individuals with the tools and techniques needed to improve
                        their typing speed and accuracy. We aim to make typing fun and efficient, ultimately
                        enhancing productivity for students, professionals, and anyone looking to improve skills.
                    </p>
                </div>

                {/* What We Offer */}
                <div className="bg-white rounded-xl p-8 max-sm:p-5 shadow-sm">
                    <h3 className="text-xl font-semibold mb-4 text-primary">
                        💡 What We Offer
                    </h3>

                    <ul className="space-y-3 text-gray-600 list-disc list-inside">
                        <li>In-depth tutorials on touch typing and speed-boosting techniques</li>
                        <li>Tips and strategies to enhance productivity and writing efficiency</li>
                        <li>Reviews and recommendations of the best typing software and tools</li>
                        <li>Actionable content written by experienced writers</li>
                    </ul>
                </div>

                {/* CTA Section */}
                <div className="bg-gradient-to-r from-orange-400 to-orange-600 text-white rounded-xl p-10 max-sm:p-5 text-center">
                    <h2 className="text-2xl font-semibold mb-4">
                        Ready to Improve Your Typing Skills?
                    </h2>
                    <p className="mb-6 opacity-90">
                        Explore our latest blogs or start writing your own insights today.
                    </p>
                    <div className="flex justify-center gap-4 flex-wrap">
                        <a
                            href="/blogs"
                            className="bg-primary cursor-pointer hover:bg-orange-700 max-sm:px-3 max-sm:py-1 text-white px-6 py-2 rounded-md shadow-md transition duration-300"
                        >
                            Explore Blogs
                        </a>
                        <a
                            href="/write"
                            className="border border-white max-sm:px-3 max-sm:py-1 px-6 py-2 rounded-lg"
                        >
                            Write a Blog
                        </a>
                    </div>
                </div>

            </div>

        </div>
    );
}
