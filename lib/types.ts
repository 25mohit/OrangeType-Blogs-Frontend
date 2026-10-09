export type Author = {
  name: string;
  publicId: string;
  username: string;
  avatar: string;
  bio: string;
  socialLinks?: SocialLinks;
};

export type SocialLinks = {
  twitter: string;
  linkedin: string;
  instagram: string;
  github: string;
  gitlab: string;
  medium: string;
  behance: string;
  dribbble: string;
  website: string;
};

export type BlogPost = {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  coverImage: string;
  coverImageCredit?: string;
  coverImageCreditUrl?: string;
  tags: string[];
  aiGenerated?: boolean;
  sourceUrl?: string;
  sourceTitle?: string;
  readTime: string;
  views: number;
  likesCount: number;
  favoritesCount: number;
  isLiked?: boolean;
  isFavorited?: boolean;
  featured?: boolean;
  status?: "draft" | "scheduled" | "published" | "inactive";
  scheduledFor?: string | null;
  createdAt: string;
  updatedAt: string;
  author: Author;
};

export type Category = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
};

export type CommentAuthor = {
  _id: string;
  publicId: string;
  name: string;
  avatar: string;
};

export type BlogComment = {
  _id: string;
  blog: string;
  parentComment: string | null;
  content: string;
  depth: number;
  createdAt: string;
  author: CommentAuthor;
  likesCount: number;
  isLiked: boolean;
  canLike: boolean;
  replies: BlogComment[];
};

export type CommentsResponse = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  comments: BlogComment[];
};

export type UserProfile = {
  _id: string;
  publicId: string;
  createdAt: string;
  name: string;
  email: string;
  authProvider?: "local" | "google" | "github" | "gitlab";
  bio: string;
  avatar?: string;
  interests?: string[];
  socialLinks?: SocialLinks;
};

export type PublicUser = {
  _id: string;
  publicId: string;
  createdAt?: string;
  name: string;
  bio?: string;
  avatar?: string;
  socialLinks?: SocialLinks;
  followersCount?: number;
  blogCount?: number;
};

export type TopWriter = {
  _id: string;
  publicId: string;
  createdAt?: string;
  name: string;
  bio: string;
  avatar: string;
  blogCount: number;
};

export type NotificationItem = {
  _id: string;
  type: "follow" | "comment" | "like" | "favorite" | "commentLike";
  message: string;
  isRead: boolean;
  createdAt: string;
  actor: {
    _id: string;
    name: string;
    publicId: string;
    avatar?: string;
  };
  blog: {
    _id: string;
    slug: string;
    title: string;
  } | null;
  comment: { _id: string } | null;
};

export type ProfileResponse = {
  user: UserProfile;
  stats: {
    drafts: number;
    scheduled: number;
    published: number;
    inactive: number;
    totalViews: number;
    followers: number;
    following: number;
  };
  posts: BlogPost[];
  availableCategories?: string[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalPosts: number;
    limit: number;
  };
  followingUsers: PublicUser[];
  favoritePosts: BlogPost[];
};

export type PublicProfileResponse = {
  user: Pick<UserProfile, "_id" | "publicId" | "createdAt" | "name" | "bio" | "avatar" | "socialLinks">;
  stats: {
    published: number;
    totalViews: number;
    followers: number;
  };
  posts: BlogPost[];
  availableCategories?: string[];
  pagination?: {
    page: number;
    totalPages: number;
    totalPosts: number;
    limit: number;
  };
};
