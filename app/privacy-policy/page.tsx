import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { LegalContentsNav } from "@/components/legal-contents-nav";

const privacyContents = [
  { id: "information", label: "Information collected" },
  { id: "usage", label: "How data is used" },
  { id: "cookies", label: "Cookies" },
  { id: "sharing", label: "Sharing and processors" },
  { id: "retention", label: "Data retention" },
  { id: "security", label: "Security" },
  { id: "rights", label: "Your rights" },
  { id: "children", label: "Children’s privacy" },
  { id: "international", label: "International users" },
  { id: "changes", label: "Policy changes" },
  { id: "privacy-contact", label: "Contact" },
];

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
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
    <section className="bg-white">
      <header className="bg-[#edf7f2] py-14 sm:py-20">
        <div className="page-shell">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-700">Privacy · 11 sections</p>
          <h1 className="mt-5 max-w-4xl font-display text-5xl font-bold leading-[1.02] tracking-[-0.035em] text-stone-950 sm:text-6xl">
            Your data should be handled with clarity.
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-8 text-stone-600">
            This Privacy Policy explains how OrangeType Blogs collects, uses, stores, and protects information when users
            visit the website, create an account, publish content, or interact with features on the platform available at
            `blogs.orangetype.in`.
          </p>
        </div>
      </header>

      <div className="page-shell grid items-start gap-10 py-12 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16 lg:py-16">
        <aside className="hidden lg:sticky lg:top-32 lg:block">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-stone-400">On this page</p>
          <LegalContentsNav items={privacyContents} accent="emerald" ariaLabel="Privacy sections" />
        </aside>

        <article className="legal-document max-w-3xl space-y-12 text-[15px] leading-8 text-stone-600">
          <div id="information">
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
            <p className="mt-2">
              Information may be provided directly, generated through platform activity, or received from a connected
              authentication provider. We limit collection to information reasonably related to operating the service.
            </p>
          </div>

          <div id="usage">
            <h2 className="text-xl font-semibold text-ink">2. How we use information</h2>
            <p className="mt-2">
              We use collected information to provide and maintain accounts, authenticate users, publish and display
              content you submit, process comments, measure readership and performance, send transactional emails (such
              as password resets), respond to support requests, detect abuse or security issues, comply with legal
              obligations, and improve features and reliability of OrangeType Blogs.
            </p>
            <p className="mt-2">
              Where required, processing is based on contractual necessity, legitimate operational interests, legal
              obligations, or consent. We do not use private account information to create unrelated advertising profiles.
            </p>
          </div>

          <div id="cookies">
            <h2 className="text-xl font-semibold text-ink">3. Cookies and similar technologies</h2>
            <p className="mt-2">
              We may use cookies, local storage, or similar technologies to keep you signed in where applicable,
              remember preferences, understand traffic patterns, and support analytics or hosting features provided by our
              infrastructure partners. You can control cookies through your browser settings, though some features may not
              work correctly if you disable them.
            </p>
            <p className="mt-2">
              Essential storage supports security and account sessions, while optional analytics should be configured to
              minimize identifiers and retention. Available preference controls will be presented where consent is required.
            </p>
          </div>

          <div id="sharing">
            <h2 className="text-xl font-semibold text-ink">4. Sharing and processors</h2>
            <p className="mt-2">
              We do not sell your personal information. We may share data with service providers that help us run the
              platform (for example hosting, email delivery, analytics, or security vendors) subject to appropriate
              confidentiality and processing terms. We may disclose information if required by law, to protect rights and
              safety, or in connection with a merger or asset transfer after notice where required.
            </p>
            <p className="mt-2">
              Providers receive only the information needed for their assigned function and should be reviewed for suitable
              security, confidentiality, deletion, and international-transfer commitments before production use.
            </p>
          </div>

          <div id="retention">
            <h2 className="text-xl font-semibold text-ink">5. Data retention</h2>
            <p className="mt-2">
              We retain account and content data for as long as your account is active or as needed to provide the
              service. Published articles may remain visible according to your publishing settings until removed. Some
              records may be kept longer where necessary for security, backups, dispute resolution, or legal compliance,
              then deleted or anonymized when no longer required.
            </p>
            <p className="mt-2">
              Retention periods may differ for account records, published content, security logs, support correspondence,
              and backups. The production policy should document concrete periods once infrastructure is finalized.
            </p>
          </div>

          <div id="security">
            <h2 className="text-xl font-semibold text-ink">6. Security</h2>
            <p className="mt-2">
              We implement reasonable technical and organizational measures designed to protect personal information.
              No method of transmission or storage is completely secure; we encourage strong passwords and prompt
              reporting of suspected unauthorized access.
            </p>
            <p className="mt-2">
              Safeguards may include access controls, encrypted transport, credential protection, monitoring, backups, and
              incident-response procedures. Access to personal information should be limited to authorized operational needs.
            </p>
          </div>

          <div id="rights">
            <h2 className="text-xl font-semibold text-ink">7. Your rights and choices</h2>
            <p className="mt-2">
              Depending on your location, you may have rights to access, correct, delete, or export certain personal
              data, or to object to or restrict some processing. You may update profile information through in-product
              settings where available. To exercise other rights or ask questions, contact us using the details in the
              contact section below.
            </p>
            <p className="mt-2">
              We may need to verify identity before completing a request and may retain a minimal record of the request.
              Some rights can be limited where retention is required for security, legal claims, or freedom of expression.
            </p>
          </div>

          <div id="children">
            <h2 className="text-xl font-semibold text-ink">8. Children&apos;s privacy</h2>
            <p className="mt-2">
              OrangeType Blogs is not directed at children under the age where parental consent is required in your
              region. We do not knowingly collect personal information from such children. If you believe we have done
              so, please contact us so we can delete the information.
            </p>
            <p className="mt-2">
              Guardians who believe a child submitted personal information should provide enough detail to locate the
              account or content without including additional sensitive information in the initial request.
            </p>
          </div>

          <div id="international">
            <h2 className="text-xl font-semibold text-ink">9. International users</h2>
            <p className="mt-2">
              If you access the platform from outside the country where servers are located, your information may be
              transferred to and processed in jurisdictions with different data protection laws. We take steps designed
              to provide appropriate safeguards where required.
            </p>
            <p className="mt-2">
              Depending on the service provider and destination, safeguards may include contractual protections or other
              approved transfer mechanisms. Production disclosures should identify relevant hosting regions and providers.
            </p>
          </div>

          <div id="changes">
            <h2 className="text-xl font-semibold text-ink">10. Changes to this policy</h2>
            <p className="mt-2">
              We may update this Privacy Policy from time to time. We will post the revised policy on this page and update
              the effective date where shown. Continued use of the platform after changes become effective constitutes
              acceptance of the updated policy, except where your consent is required for new uses.
            </p>
            <p className="mt-2">
              Material changes should be summarized clearly rather than silently replacing prior language. Earlier versions
              or effective dates may be retained where useful for transparency and compliance.
            </p>
          </div>

          <div id="privacy-contact">
            <h2 className="text-xl font-semibold text-ink">11. Contact</h2>
            <p className="mt-2">
              For privacy-related requests or questions about OrangeType Blogs, replace this paragraph with official
              contact details (email and, if applicable, postal address) before launch.
            </p>
            <p className="mt-2">
              The final contact notice should name the responsible operating entity and provide a monitored privacy channel,
              expected verification process, and escalation route for unresolved requests or complaints.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
