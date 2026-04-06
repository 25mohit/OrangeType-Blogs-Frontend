import { BlogPost, Product } from "@/lib/types";

export const mockPosts: BlogPost[] = [
  {
    _id: "1",
    slug: "build-faster-typing-habits",
    title: "Build Faster Typing Habits Without Burning Out",
    excerpt: "A practical routine for improving typing speed with better rhythm, posture, and break cycles.",
    content:
      "Typing speed improves when technique, consistency, and ergonomics move together. Start with 15-minute focused drills, review your error pattern, and end each session with real writing instead of more tests. This keeps improvement transferable to work and blogging.",
    category: "Typing",
    coverImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    tags: ["Typing", "Practice", "Productivity"],
    readTime: "6 min read",
    views: 2840,
    featured: true,
    createdAt: "2026-04-01T10:00:00.000Z",
    author: {
      name: "Aarav Mehta",
      username: "@aaravtypes",
      avatar: "AM",
      bio: "Typing coach and workflow writer."
    }
  },
  {
    _id: "2",
    slug: "best-keyboards-for-writers",
    title: "Best Keyboards for Writers and Daily Bloggers",
    excerpt: "What actually matters when choosing a keyboard for long-form writing and editing.",
    content:
      "For most writers, comfort beats specs. Look for key travel, switch noise, wrist angle, and layout consistency. Split ergonomic boards help some users, while laptop writers may benefit more from an external low-profile keyboard than a mechanical one.",
    category: "Hardware",
    coverImage: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=1200&q=80",
    tags: ["Keyboard", "Hardware", "Writers"],
    readTime: "8 min read",
    views: 5210,
    createdAt: "2026-04-03T10:00:00.000Z",
    author: {
      name: "Neha Sharma",
      username: "@nehawrites",
      avatar: "NS",
      bio: "Covers creator tools and writing setups."
    }
  },
  {
    _id: "3",
    slug: "software-tools-for-distraction-free-writing",
    title: "Software Tools for Distraction-Free Writing",
    excerpt: "A shortlist of writing tools that help you stay focused while drafting blogs or documentation.",
    content:
      "The right writing software removes friction instead of adding features. Start with a clean editor, version your drafts, and use a separate research capture app so your writing session stays uncluttered.",
    category: "Software",
    coverImage: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80",
    tags: ["Software", "Writing", "Focus"],
    readTime: "5 min read",
    views: 1830,
    createdAt: "2026-04-05T10:00:00.000Z",
    author: {
      name: "Rohan Das",
      username: "@rohancode",
      avatar: "RD",
      bio: "Writes about software and focused work."
    }
  }
];

export const mockProducts: Product[] = [
  {
    slug: "orangetype-mechanical-keyboard",
    name: "OrangeType Mechanical Keyboard",
    category: "Keyboard",
    description: "A writer-focused keyboard concept with tactile switches, warm backlight, and a compact layout.",
    image: "https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?auto=format&fit=crop&w=1200&q=80",
    price: "Rs. 5,999",
    features: ["Hot-swappable switches", "Warm white backlight", "Compact 75% layout", "Mac and Windows support"]
  },
  {
    slug: "typing-course-pro",
    name: "Typing Course Pro",
    category: "Digital Product",
    description: "A structured course for typing technique, speed building, and writing posture habits.",
    image: "https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=1200&q=80",
    price: "Rs. 1,499",
    features: ["Progress drills", "Weekly goals", "Writer-focused lessons", "Printable posture guide"]
  }
];
