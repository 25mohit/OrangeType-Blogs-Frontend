import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service for OrangeType Blogs",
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
    <section className="page-shell py-14 max-sm:py-7">
      <div className="section-card mx-auto max-w-4xl p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">Terms and Conditions</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">Terms governing the use of OrangeType Blogs</h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">
          These Terms and Conditions govern access to and use of OrangeType Blogs, including all content, features,
          user accounts, and publishing tools available through `blogs.orangetype.in`. By accessing or using the
          platform, users agree to follow these terms.
        </p>

        <div className="mt-8 space-y-8 text-sm leading-7 text-slate-600">
          <div>
            <h2 className="text-xl font-semibold text-ink">1. Acceptance of terms</h2>
            <p className="mt-2">
              By creating an account, publishing content, or using any feature on OrangeType Blogs, you confirm that
              you have read, understood, and agreed to these Terms and Conditions. If you do not agree, you should not
              use the platform.
            </p>
          </div>

          <div>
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
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">3. Platform purpose</h2>
            <p className="mt-2">
              OrangeType Blogs is intended as a content platform for blogs and articles related primarily to typing,
              keyboards, software, computers, productivity, digital learning, and closely related subjects. Content
              outside this scope may be removed if it does not fit the editorial direction of the platform.
            </p>
          </div>

          <div>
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
          </div>

          <div>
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
          </div>

          <div>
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
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">7. Prohibited conduct</h2>
            <p className="mt-2">
              Users may not attempt to interfere with the normal operation of the website, scrape content in
              unauthorized ways, reverse engineer restricted features, exploit vulnerabilities, impersonate others,
              bypass security controls, or use the platform for fraud, harassment, or illegal activity.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">8. Third-party services and links</h2>
            <p className="mt-2">
              The platform may contain links to third-party services, embedded media, analytics tools, hosting
              infrastructure, or integrations. OrangeType Blogs is not responsible for the content, policies, or
              practices of third-party services and users interact with them at their own discretion.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">9. Availability and service changes</h2>
            <p className="mt-2">
              We may update, suspend, or discontinue any part of the platform at any time, including features,
              categories, publishing rules, storage limits, or access methods. We do not guarantee uninterrupted or
              error-free availability.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">10. Disclaimer of warranties</h2>
            <p className="mt-2">
              OrangeType Blogs is provided on an &quot;as is&quot; and &quot;as available&quot; basis. To the fullest extent permitted by
              law, the platform disclaims warranties of accuracy, reliability, availability, fitness for a particular
              purpose, merchantability, non-infringement, and uninterrupted access.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">11. Limitation of liability</h2>
            <p className="mt-2">
              To the maximum extent permitted by law, OrangeType Blogs and its operators shall not be liable for
              indirect, incidental, special, consequential, exemplary, or punitive damages arising from use of the
              platform, user content, service interruptions, unauthorized access, or reliance on published materials.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">12. Indemnification</h2>
            <p className="mt-2">
              Users agree to indemnify and hold harmless OrangeType Blogs, its owners, operators, affiliates, and
              service providers from claims, liabilities, losses, damages, and expenses arising out of content they
              publish, misuse of the service, or violation of these terms or applicable law.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">13. Termination</h2>
            <p className="mt-2">
              We may suspend or terminate access to all or part of the platform at any time where necessary to protect
              the service, users, legal compliance, or platform integrity. Users may also stop using the service at any
              time, subject to any ongoing obligations connected to content already published.
            </p>
          </div>

          <div>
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
          </div>

          <div>
            <h2 className="text-xl font-semibold text-ink">15. Contact information</h2>
            <p className="mt-2">
              Before launching publicly, replace this section with the official contact details for legal notices,
              support requests, copyright complaints, and general inquiries relating to OrangeType Blogs.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
