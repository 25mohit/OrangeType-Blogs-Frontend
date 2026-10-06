import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { LegalContentsNav } from "@/components/legal-contents-nav";

const termsContents = [
  { id: "acceptance", label: "Acceptance" },
  { id: "accounts", label: "Accounts" },
  { id: "purpose", label: "Platform purpose" },
  { id: "publishing", label: "Publishing rules" },
  { id: "moderation", label: "Moderation" },
  { id: "intellectual-property", label: "Intellectual property" },
  { id: "conduct", label: "Prohibited conduct" },
  { id: "services", label: "Third-party services" },
  { id: "availability", label: "Availability" },
  { id: "warranties", label: "Warranties" },
  { id: "liability", label: "Liability" },
  { id: "indemnification", label: "Indemnification" },
  { id: "termination", label: "Termination" },
  { id: "governing-law", label: "Governing law" },
  { id: "contact", label: "Contact" },
];

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Official Terms of Service for OrangeType Blogs: account rules, eligibility, publishing and moderation, user content license, prohibited conduct, disclaimers, liability limits, termination, governing law, and contact for legal notices on blogs.orangetype.in.",
  socialDescription:
    "Terms governing accounts, publishing, intellectual property, and acceptable use on OrangeType Blogs.",
  path: "/terms",
  keywords: [
    "OrangeType Blogs terms",
    "terms of service",
    "user agreement",
    "blog platform terms",
    "content license",
    "acceptable use",
    "blogs.orangetype.in",
  ],
  ogImageAlt: "OrangeType Blogs Terms of Service",
});

export default function TermsPage() {
  return (
    <section className="bg-white">
      <header className="bg-[#fff3e7] py-14 sm:py-20">
        <div className="page-shell">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-700">Legal · 15 sections</p>
          <h1 className="mt-5 max-w-4xl font-display text-5xl font-bold leading-[1.02] tracking-[-0.035em] text-stone-950 sm:text-6xl">
            Terms for a thoughtful publishing community.
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-8 text-stone-600">
            These Terms and Conditions govern access to and use of OrangeType Blogs, including all content, features,
            user accounts, and publishing tools available through `blogs.orangetype.in`. By accessing or using the
            platform, users agree to follow these terms.
          </p>
        </div>
      </header>

      <div className="page-shell grid items-start gap-10 py-12 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16 lg:py-16">
        <aside className="hidden lg:sticky lg:top-32 lg:block">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-stone-400">On this page</p>
          <LegalContentsNav items={termsContents} ariaLabel="Terms sections" />
        </aside>

        <article className="legal-document max-w-3xl space-y-12 text-[15px] leading-8 text-stone-600">
          <div id="acceptance">
            <h2 className="text-xl font-semibold text-ink">1. Acceptance of terms</h2>
            <p className="mt-2">
              By creating an account, publishing content, or using any feature on OrangeType Blogs, you confirm that
              you have read, understood, and agreed to these Terms and Conditions. If you do not agree, you should not
              use the platform.
            </p>
            <p className="mt-2">
              These terms apply whether you browse publicly, maintain a writer profile, save stories, comment, or use
              authenticated publishing tools. Additional feature-specific notices may supplement these terms when shown.
            </p>
          </div>

          <div id="accounts">
            <h2 className="text-xl font-semibold text-ink">2. Eligibility and accounts</h2>
            <p className="mt-2">
              Users are responsible for providing accurate account information and maintaining the confidentiality of
              their login credentials. You are responsible for all activity that occurs under your account unless you
              promptly notify the platform owner of unauthorized access.
            </p>
            <p className="mt-2">
              We may suspend, restrict, or terminate accounts that contain false information, engage in abuse, violate
              community standards, or create risk for the platform or its users.
            </p>
            <p className="mt-2">
              Keep your contact details current and notify us promptly if you believe your account has been compromised.
              Accounts may not be sold, transferred, or used to impersonate another person or organization.
            </p>
          </div>

          <div id="purpose">
            <h2 className="text-xl font-semibold text-ink">3. Platform purpose</h2>
            <p className="mt-2">
              OrangeType Blogs is intended as a content platform for blogs and articles related primarily to typing,
              technology, business, creativity, culture, learning, wellness, lifestyle, and other community interests. Content
              outside this scope may be removed if it does not fit the editorial direction of the platform.
            </p>
            <p className="mt-2">
              The platform supports both readers and writers. Discovery, recommendations, and visibility may change as
              editorial standards, community interests, and product capabilities evolve.
            </p>
          </div>

          <div id="publishing">
            <h2 className="text-xl font-semibold text-ink">4. User content and publishing rules</h2>
            <p className="mt-2">
              Users may submit original content for publication, including articles, images, profile descriptions,
              comments, and related metadata. By submitting content, you represent that you own it or have the legal
              right to publish it and that it does not infringe on the rights of any third party.
            </p>
            <p className="mt-2">
              You must not publish unlawful, defamatory, abusive, hateful, obscene, misleading, plagiarized, spammy, or
              malicious content. You must also not upload malware, tracking code, deceptive links, or harmful scripts.
            </p>
            <p className="mt-2">
              Writers should clearly distinguish personal opinion, sponsored material, quotations, and factual claims.
              Sources, image rights, and required disclosures remain the responsibility of the person publishing them.
            </p>
          </div>

          <div id="moderation">
            <h2 className="text-xl font-semibold text-ink">5. Content moderation and removal</h2>
            <p className="mt-2">
              OrangeType Blogs reserves the right to review, edit, unpublish, or delete content at its discretion,
              especially where necessary to enforce editorial standards, legal compliance, intellectual property rights,
              security, or community safety.
            </p>
            <p className="mt-2">
              Repeated violations may lead to reduced visibility, account restrictions, suspension, or permanent
              termination.
            </p>
            <p className="mt-2">
              Moderation decisions may consider context, severity, repetition, and potential harm. Where appropriate, we
              may provide a reason for an action or an opportunity to correct content before stronger measures are taken.
            </p>
          </div>

          <div id="intellectual-property">
            <h2 className="text-xl font-semibold text-ink">6. Intellectual property</h2>
            <p className="mt-2">
              Users retain ownership of the original content they create, subject to any rights granted under these
              terms. By publishing content on OrangeType Blogs, you grant the platform a non-exclusive, worldwide,
              royalty-free license to host, display, distribute, format, promote, and archive that content in
              connection with the operation and marketing of the service.
            </p>
            <p className="mt-2">
              The OrangeType Blogs name, branding, interface design, and platform code remain the property of their
              respective owners unless otherwise stated.
            </p>
            <p className="mt-2">
              The publishing license ends when content is deleted, except where copies must remain temporarily in backups,
              legal records, syndicated feeds, or materials already shared by other users outside our control.
            </p>
          </div>

          <div id="conduct">
            <h2 className="text-xl font-semibold text-ink">7. Prohibited conduct</h2>
            <p className="mt-2">
              Users may not attempt to interfere with the normal operation of the website, scrape content in
              unauthorized ways, reverse engineer restricted features, exploit vulnerabilities, impersonate others,
              bypass security controls, or use the platform for fraud, harassment, or illegal activity.
            </p>
            <p className="mt-2">
              Automated access must respect published technical controls and must not create excessive load. Manipulating
              views, reactions, follows, search ranking, or other engagement signals is also prohibited.
            </p>
          </div>

          <div id="services">
            <h2 className="text-xl font-semibold text-ink">8. Third-party services and links</h2>
            <p className="mt-2">
              The platform may contain links to third-party services, embedded media, analytics tools, hosting
              infrastructure, or integrations. OrangeType Blogs is not responsible for the content, policies, or
              practices of third-party services and users interact with them at their own discretion.
            </p>
            <p className="mt-2">
              Third-party availability, security, and data handling are governed by their own terms. A link or integration
              does not imply endorsement, and users should review external policies before sharing information.
            </p>
          </div>

          <div id="availability">
            <h2 className="text-xl font-semibold text-ink">9. Availability and service changes</h2>
            <p className="mt-2">
              We may update, suspend, or discontinue any part of the platform at any time, including features,
              categories, publishing rules, storage limits, or access methods. We do not guarantee uninterrupted or
              error-free availability.
            </p>
            <p className="mt-2">
              Planned maintenance, security work, provider outages, or circumstances beyond reasonable control may affect
              access. We may communicate material interruptions through the service-status page or other suitable channels.
            </p>
          </div>

          <div id="warranties">
            <h2 className="text-xl font-semibold text-ink">10. Disclaimer of warranties</h2>
            <p className="mt-2">
              OrangeType Blogs is provided on an &quot;as is&quot; and &quot;as available&quot; basis. To the fullest extent permitted by
              law, the platform disclaims warranties of accuracy, reliability, availability, fitness for a particular
              purpose, merchantability, non-infringement, and uninterrupted access.
            </p>
            <p className="mt-2">
              Published stories reflect their individual authors. Readers should independently verify information before
              relying on it for professional, financial, medical, legal, or other consequential decisions.
            </p>
          </div>

          <div id="liability">
            <h2 className="text-xl font-semibold text-ink">11. Limitation of liability</h2>
            <p className="mt-2">
              To the maximum extent permitted by law, OrangeType Blogs and its operators shall not be liable for
              indirect, incidental, special, consequential, exemplary, or punitive damages arising from use of the
              platform, user content, service interruptions, unauthorized access, or reliance on published materials.
            </p>
            <p className="mt-2">
              Nothing in these terms excludes liability that cannot lawfully be excluded. Any permitted limitation will be
              applied only to the extent allowed by the law governing the final operating entity.
            </p>
          </div>

          <div id="indemnification">
            <h2 className="text-xl font-semibold text-ink">12. Indemnification</h2>
            <p className="mt-2">
              Users agree to indemnify and hold harmless OrangeType Blogs, its owners, operators, affiliates, and
              service providers from claims, liabilities, losses, damages, and expenses arising out of content they
              publish, misuse of the service, or violation of these terms or applicable law.
            </p>
            <p className="mt-2">
              This obligation applies to reasonable costs connected to third-party claims and does not require a user to
              indemnify the platform for conduct for which the platform is independently responsible.
            </p>
          </div>

          <div id="termination">
            <h2 className="text-xl font-semibold text-ink">13. Termination</h2>
            <p className="mt-2">
              We may suspend or terminate access to all or part of the platform at any time where necessary to protect
              the service, users, legal compliance, or platform integrity. Users may also stop using the service at any
              time, subject to any ongoing obligations connected to content already published.
            </p>
            <p className="mt-2">
              After termination, provisions concerning ownership, licenses already exercised, disclaimers, liability,
              dispute handling, and other terms that logically survive will continue where legally applicable.
            </p>
          </div>

          <div id="governing-law">
            <h2 className="text-xl font-semibold text-ink">14. Governing law and updates</h2>
            <p className="mt-2">
              These terms should be governed by the laws applicable to the final operating entity and jurisdiction of
              OrangeType Blogs. Before deployment, this section should be customized with the correct legal jurisdiction
              and formally reviewed if needed.
            </p>
            <p className="mt-2">
              We may update these terms from time to time. Continued use of the platform after updates take effect will
              constitute acceptance of the revised terms.
            </p>
            <p className="mt-2">
              Material updates should be communicated with reasonable notice when practical. The effective jurisdiction,
              dispute forum, and operating-entity details must be completed before these terms are used for public launch.
            </p>
          </div>

          <div id="contact">
            <h2 className="text-xl font-semibold text-ink">15. Contact information</h2>
            <p className="mt-2">
              Before launching publicly, replace this section with the official contact details for legal notices,
              support requests, copyright complaints, and general inquiries relating to OrangeType Blogs.
            </p>
            <p className="mt-2">
              The final notice should identify a monitored email address, expected response channel, and any information a
              requester should include so legal, safety, and intellectual-property concerns can be assessed efficiently.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
