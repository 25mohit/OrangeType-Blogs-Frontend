'use client'
import { useState } from "react";
import Input from "../components/Utils/Form/Input";
import Button from "../components/Utils/Form/Button";
import Textarea from "../components/Utils/Form/Textarea";

export default function ContactPage() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log(form);
        // Call API here
    };

    return (
        <div className="bg-[#f5f6f8] min-h-screen">
            <div className="max-w-7xl max-2xl:px-4 mx-auto px-4 py-16">

                {/* Page Title */}
                <h1 className="text-4xl text-heading font-bold text-center mb-6">
                    Contact Us
                </h1>

                <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
                    Have questions or feedback? We'd love to hear from you.
                    Fill out the form below and our team will get back to you soon.
                </p>

                <div className="grid md:grid-cols-2 gap-10 max-md:gap-6">

                    {/* Left Info Section */}
                    <div className="space-y-6">

                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="font-semibold text-lg text-orange-500 mb-2">
                                📧 Email Us
                            </h3>
                            <p className="text-gray-600">
                                contact@orangetype.in
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="font-semibold text-lg text-orange-500 mb-2">
                                📞 Call Us
                            </h3>
                            <p className="text-gray-600">
                                +91 98765 43210
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="font-semibold text-lg text-orange-500 mb-2">
                                📍 Location
                            </h3>
                            <p className="text-gray-600">
                                India
                            </p>
                        </div>

                    </div>

                    {/* Right Contact Form */}
                    <div className="bg-white p-8 rounded-xl shadow-sm">
                        <h2 className="text-2xl font-semibold mb-6">
                            Send a Message
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-5">

                                <Input label="Name" type="text" />
                                <Input label="Email" type="email" />
                                <Input label="Subject" type="text" />
                                <Textarea label="Message" />
                                {/* <Input label="Message" type="textarea" /> */}

                            {/* Submit Button */}
                            <Button onClick={() => { }} label="Submit" />

                        </form>
                    </div>

                </div>
            </div>
        </div>
    );
}