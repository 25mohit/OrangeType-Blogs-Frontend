import { Metadata } from "next";
import ContactUsUI from "./component/ContactUsUI";

export const metadata: Metadata = {
    title: "Contact OrangeType Blogs | Get in Touch",

    description:
        "Contact OrangeType Blogs for inquiries, feedback, collaborations, or support related to typing speed improvement and productivity guides.",

    alternates: {
        canonical: "https://blogs.orangetype.in/contact-us",
    },

    openGraph: {
        title: "Contact OrangeType Blogs",
        description:
            "Have questions or feedback? Reach out to OrangeType Blogs for support, collaborations, or typing-related inquiries.",
        url: "https://blogs.orangetype.in/contact-us",
        siteName: "OrangeType Blogs",
        images: [
            {
                url: "https://blogs.orangetype.in/og-contact.png",
                width: 1200,
                height: 630,
                alt: "Contact OrangeType Blogs - Typing & Productivity Platform",
            },
        ],
        type: "website",
    },

    twitter: {
        card: "summary_large_image",
        title: "Contact OrangeType Blogs",
        description:
            "Get in touch with OrangeType Blogs for support, feedback, or collaboration opportunities.",
        images: ["https://blogs.orangetype.in/og-contact.png"],
    },
};

export default function ContactPage() {

    return (
        <ContactUsUI />
    );
}