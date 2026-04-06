export type Author = {
  name: string;
  username: string;
  avatar: string;
  bio: string;
};

export type BlogPost = {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  coverImage: string;
  tags: string[];
  readTime: string;
  views: number;
  featured?: boolean;
  status?: "draft" | "published" | "inactive";
  createdAt: string;
  author: Author;
};

export type Product = {
  slug: string;
  name: string;
  category: string;
  description: string;
  image: string;
  price: string;
  features: string[];
};

export type UserProfile = {
  _id: string;
  name: string;
  email: string;
  bio: string;
  avatar?: string;
  interests?: string[];
};

export type ProfileResponse = {
  user: UserProfile;
  stats: {
    drafts: number;
    published: number;
    inactive: number;
    totalViews: number;
  };
  posts: BlogPost[];
};
