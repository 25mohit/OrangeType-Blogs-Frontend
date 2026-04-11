import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy — how OrangeType Blogs uses your data",
  description:
    "OrangeType Blogs Privacy Policy: what personal data we collect (accounts, profiles, published content, comments), how we use cookies and analytics, data retention, your rights, and how to contact us regarding privacy at blogs.orangetype.in.",
  socialDescription:
    "Read how OrangeType Blogs collects, stores, and protects account and publishing data.",
  path: "/privacy-policy",
  keywords: [
    "OrangeType Blogs privacy",
    "privacy policy",
    "data protection",
    "blog platform privacy",
    "GDPR",
    "user data",
    "blogs.orangetype.in",
  ],
  ogImageAlt: "OrangeType Blogs Privacy Policy",
});

export default function PrivacyPolicyPage() {
  return (
    <section className="page-shell py-14 max-sm:py-7">
      <div className="section-card mx-auto max-w-4xl p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">Privacy Policy</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">How OrangeType Blogs collects and uses data</h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">
          This Privacy Policy explains how OrangeType Blogs collects, uses, stores, and protects information when users
          visit the website, create an account, publish content, or interact with features on the platform available at
          `blogs.orangetype.in`.
        </p>

        <div className="mt-8 space-y-8 text-sm leading-7 text-slate-600">
          <div>
            <h2 className="text-xl font-semibold text-ink">1. Information we collect</h2>
            <p className="mt-2">
              We may collect personal information such as your name, email address, profile details, biography, and any
              content you choose to publish on the platform. This includes blog titles, article content, tags, comments,
              uploaded images, profile avatars, and messages sent through any contact or support forms.
            </p>
            <p className="mt-2">
              We may also collect technical information automatically when you use the service, such as IP address,
              browser type, device identifiers, approximate location derived from network data, pages viewed, referring
              URLs, and timestamps. This helps us operate, secure, and improve the platform.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">2. How we use information</h2>
            <p className="mt-2">
              We use collected information to provide and maintain accounts, authenticate users, publish and display
              content you submit, process comments, measure readership and performance, send transactional emails (such
              as password resets), respond to support requests, detect abuse or security issues, comply with legal
              obligations, and improve features and reliability of OrangeType Blogs.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">3. Cookies and similar technologies</h2>
            <p className="mt-2">
              We may use cookies, local storage, or similar technologies to keep you signed in where applicable,
              remember preferences, understand traffic patterns, and support analytics or hosting features provided by our
              infrastructure partners. You can control cookies through your browser settings, though some features may not
              work correctly if you disable them.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">4. Sharing and processors</h2>
            <p className="mt-2">
              We do not sell your personal information. We may share data with service providers that help us run the
              platform (for example hosting, email delivery, analytics, or security vendors) subject to appropriate
              confidentiality and processing terms. We may disclose information if required by law, to protect rights and
              safety, or in connection with a merger or asset transfer after notice where required.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">5. Data retention</h2>
            <p className="mt-2">
              We retain account and content data for as long as your account is active or as needed to provide the
              service. Published articles may remain visible according to your publishing settings until removed. Some
              records may be kept longer where necessary for security, backups, dispute resolution, or legal compliance,
              then deleted or anonymized when no longer required.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">6. Security</h2>
            <p className="mt-2">
              We implement reasonable technical and organizational measures designed to protect personal information.
              No method of transmission or storage is completely secure; we encourage strong passwords and prompt
              reporting of suspected unauthorized access.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">7. Your rights and choices</h2>
            <p className="mt-2">
              Depending on your location, you may have rights to access, correct, delete, or export certain personal
              data, or to object to or restrict some processing. You may update profile information through in-product
              settings where available. To exercise other rights or ask questions, contact us using the details in the
              contact section below.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">8. Children&apos;s privacy</h2>
            <p className="mt-2">
              OrangeType Blogs is not directed at children under the age where parental consent is required in your
              region. We do not knowingly collect personal information from such children. If you believe we have done
              so, please contact us so we can delete the information.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">9. International users</h2>
            <p className="mt-2">
              If you access the platform from outside the country where servers are located, your information may be
              transferred to and processed in jurisdictions with different data protection laws. We take steps designed
              to provide appropriate safeguards where required.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">10. Changes to this policy</h2>
            <p className="mt-2">
              We may update this Privacy Policy from time to time. We will post the revised policy on this page and update
              the effective date where shown. Continued use of the platform after changes become effective constitutes
              acceptance of the updated policy, except where your consent is required for new uses.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">11. Contact</h2>
            <p className="mt-2">
              For privacy-related requests or questions about OrangeType Blogs, replace this paragraph with official
              contact details (email and, if applicable, postal address) before launch.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
