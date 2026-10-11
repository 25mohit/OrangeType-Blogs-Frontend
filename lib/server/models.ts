import mongoose, { Schema } from "mongoose";

const socialLinks = {
  twitter: { type: String, default: "" },
  linkedin: { type: String, default: "" },
  instagram: { type: String, default: "" },
  github: { type: String, default: "" },
  gitlab: { type: String, default: "" },
  medium: { type: String, default: "" },
  behance: { type: String, default: "" },
  dribbble: { type: String, default: "" },
  website: { type: String, default: "" }
};

const linkedAccountSchema = new Schema({
  provider: { type: String, enum: ["google", "github", "gitlab"], required: true },
  providerAccountId: { type: String, required: true, trim: true },
  identityKey: { type: String, required: true, trim: true },
  linkedAt: { type: Date, default: Date.now }
}, { _id: false });

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  publicId: { type: String, required: true, unique: true, trim: true, minlength: 7, maxlength: 10 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, default: "" },
  authProvider: { type: String, enum: ["local", "google", "github", "gitlab"], default: "local" },
  providerAccountId: { type: String, default: "", select: false },
  linkedAccounts: { type: [linkedAccountSchema], default: [], select: false },
  bio: { type: String, default: "", maxlength: 500 },
  avatar: { type: String, default: "" },
  interests: { type: [String], default: [] },
  followers: { type: [Schema.Types.ObjectId], ref: "User", default: [] },
  following: { type: [Schema.Types.ObjectId], ref: "User", default: [] },
  resetPasswordToken: { type: String, default: null },
  resetPasswordExpiresAt: { type: Date, default: null },
  passwordChangeOtp: { type: String, default: null },
  passwordChangeOtpExpiresAt: { type: Date, default: null },
  pendingPasswordHash: { type: String, default: null },
  socialLinks
}, { timestamps: true });

userSchema.index({ "linkedAccounts.identityKey": 1 }, { unique: true, sparse: true });

const blogSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 110 },
  slug: { type: String, required: true, unique: true, trim: true },
  excerpt: { type: String, required: true, maxlength: 250 },
  content: { type: String, required: true },
  category: { type: String, default: "Technology & AI" },
  coverImage: { type: String, default: "" },
  coverImageKey: { type: String, unique: true, sparse: true, default: undefined },
  coverImageCredit: { type: String, default: "" },
  coverImageCreditUrl: { type: String, default: "" },
  tags: { type: [String], default: [] },
  aiGenerated: { type: Boolean, default: false },
  sourceUrl: { type: String, default: "" },
  sourceTitle: { type: String, default: "" },
  aiRunKey: { type: String, unique: true, sparse: true, default: undefined },
  views: { type: Number, default: 0 },
  likedBy: { type: [Schema.Types.ObjectId], ref: "User", default: [] },
  favoritedBy: { type: [Schema.Types.ObjectId], ref: "User", default: [] },
  featured: { type: Boolean, default: false },
  status: { type: String, enum: ["draft", "scheduled", "published", "inactive"], default: "draft" },
  scheduledFor: { type: Date, default: null },
  publishedAt: { type: Date, default: null },
  editedAt: { type: Date, default: null },
  author: { type: Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

const categorySchema = new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, required: true, unique: true, trim: true },
  description: { type: String, default: "" },
  order: { type: Number, default: 0 }
}, { timestamps: true });

const commentSchema = new Schema({
  blog: { type: Schema.Types.ObjectId, ref: "Blog", required: true, index: true },
  author: { type: Schema.Types.ObjectId, ref: "User", required: true },
  parentComment: { type: Schema.Types.ObjectId, ref: "Comment", default: null, index: true },
  content: { type: String, required: true, trim: true, maxlength: 3000 },
  depth: { type: Number, required: true, min: 0, max: 19, default: 0 },
  likedBy: { type: [Schema.Types.ObjectId], ref: "User", default: [] }
}, { timestamps: true });

const notificationSchema = new Schema({
  recipient: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  actor: { type: Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: ["follow", "comment", "like", "favorite", "commentLike"], required: true },
  blog: { type: Schema.Types.ObjectId, ref: "Blog", default: null },
  comment: { type: Schema.Types.ObjectId, ref: "Comment", default: null },
  message: { type: String, required: true, trim: true },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

const blogReportSchema = new Schema({
  blog: { type: Schema.Types.ObjectId, ref: "Blog", required: true, index: true },
  reporter: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  reason: { type: String, enum: ["spam", "harassment", "misinformation", "copyright", "other"], required: true },
  details: { type: String, default: "", trim: true, maxlength: 1000 },
  status: { type: String, enum: ["pending", "reviewed", "dismissed"], default: "pending", index: true }
}, { timestamps: true });

blogReportSchema.index({ blog: 1, reporter: 1 }, { unique: true });

const processedNewsSchema = new Schema({
  url: { type: String, required: true, unique: true, trim: true },
  title: { type: String, required: true, trim: true },
  processedAt: { type: Date, default: Date.now }
}, { timestamps: true });

const aiGenerationSummarySchema = new Schema({
  dateKey: { type: String, required: true, unique: true },
  emailedAt: { type: Date, default: null },
  publishedCount: { type: Number, default: 0 }
}, { timestamps: true });

const rateLimitSchema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
});

export const User = mongoose.models.User || mongoose.model("User", userSchema);
export const Blog = mongoose.models.Blog || mongoose.model("Blog", blogSchema);
export const Category = mongoose.models.Category || mongoose.model("Category", categorySchema);
export const Comment = mongoose.models.Comment || mongoose.model("Comment", commentSchema);
export const Notification = mongoose.models.Notification || mongoose.model("Notification", notificationSchema);
export const BlogReport = mongoose.models.BlogReport || mongoose.model("BlogReport", blogReportSchema);
export const ProcessedNews = mongoose.models.ProcessedNews || mongoose.model("ProcessedNews", processedNewsSchema);
export const AiGenerationSummary = mongoose.models.AiGenerationSummary || mongoose.model("AiGenerationSummary", aiGenerationSummarySchema);
export const RateLimit = mongoose.models.RateLimit || mongoose.model("RateLimit", rateLimitSchema);
