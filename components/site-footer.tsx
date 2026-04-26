import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { Instagram, Linkedin, Twitter } from "lucide-react";
import { Logo } from "./branding/logo";
import { ThemeToggle } from "./theme-toggle";

export function SiteFooter() {
  return (
    <footer className="bg-white border-t border-slate-100 dark:bg-slate-950 dark:border-slate-800">
      <div className="page-shell pt-20 pb-10">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-6">
            <Link href="/" className="flex items-center gap-2">
              <Logo className="h-8 w-auto" />
              <span className="text-xl text-orange-600 font-display tracking-tighter">
                Blogs
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {siteConfig.description}
            </p>
            <div className="flex gap-4">
              <a 
                href={siteConfig.links.linkedin} 
                target="_blank" 
                rel="noopener noreferrer"
                className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center hover:bg-orange-600 hover:text-white transition-colors text-slate-400"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a 
                href={siteConfig.links.twitter} 
                target="_blank" 
                rel="noopener noreferrer"
                className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center hover:bg-orange-600 hover:text-white transition-colors text-slate-400"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a 
                href={siteConfig.links.instagram} 
                target="_blank" 
                rel="noopener noreferrer"
                className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center hover:bg-orange-600 hover:text-white transition-colors text-slate-400"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-6">Platform</h4>
            <ul className="space-y-4 text-sm text-slate-500 dark:text-slate-400">
              <li><Link href="/write" className="hover:text-orange-600 transition-colors">Start Writing</Link></li>
              <li><Link href="/latest-posts" className="hover:text-orange-600 transition-colors">Explore Blogs</Link></li>
              <li><Link href="/search" className="hover:text-orange-600 transition-colors">Search Content</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-6">Support</h4>
            <ul className="space-y-4 text-sm text-slate-500 dark:text-slate-400">
              <li><Link href="/terms" className="hover:text-orange-600 transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-orange-600 transition-colors">Privacy Policy</Link></li>
              <li><Link href="mailto:hello@orangetype.in" className="hover:text-orange-600 transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-6">Built by</h4>
            <Link href={siteConfig.author.website} target="_blank" className="group">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 transition-colors group-hover:border-orange-500/20">
                <p className="text-xs font-medium text-slate-400 group-hover:text-orange-600 transition-colors">Developed with precision by</p>
                <p className="mt-1 font-bold text-slate-900 dark:text-white">{siteConfig.author.name}</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="mt-20 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
            <p className="text-xs font-medium text-slate-400">
              © {new Date().getFullYear()} OrangeType Blogs. All rights reserved.
            </p>
            <ThemeToggle />
          </div>
          <div className="flex gap-6 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            <span className="cursor-pointer hover:text-slate-600">Status</span>
            <span className="cursor-pointer hover:text-slate-600">RSS Feed</span>
            <span className="cursor-pointer hover:text-slate-600">Sitemap</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

