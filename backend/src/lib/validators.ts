import { z } from "zod";

const imageUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      val.startsWith("http://") ||
      val.startsWith("https://"),
    "Image URL must be a relative path or http(s) URL",
  );

const optionalUrlSchema = z
  .string()
  .trim()
  .max(400)
  .refine(
    (val) => val === "" || val.startsWith("http://") || val.startsWith("https://"),
    "URL must start with http:// or https://",
  );

export const setupAdminSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.string().trim().email("Enter a valid email").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email").toLowerCase(),
  password: z.string().min(1, "Password is required").max(128),
});

export const statusSchema = z.enum(["draft", "published"]);

export const eventSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(140),
  description: z.string().trim().min(4, "Description is required").max(2000),
  date: z.string().trim().min(4, "Date is required").max(40),
  location: z.string().trim().min(2, "Location is required").max(180),
  category: z.string().trim().min(2, "Category is required").max(60),
  kind: z.enum(["event", "project"]).default("event"),
  coverImage: imageUrlSchema.default(""),
  status: statusSchema.default("draft"),
  featured: z.boolean().default(false),
});

export const newsSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  excerpt: z.string().trim().min(4, "Excerpt is required").max(500),
  content: z.string().trim().min(4, "Content is required").max(20000),
  coverImage: imageUrlSchema.default(""),
  author: z.string().trim().min(2, "Author is required").max(80),
  category: z.string().trim().min(2, "Category is required").max(60),
  publishedAt: z.string().trim().min(4, "Publication date is required").max(40),
  status: statusSchema.default("draft"),
  featured: z.boolean().default(false),
});

export const memberSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  role: z.string().trim().min(2, "Role is required").max(100),
  department: z.string().trim().max(120).default(""),
  bio: z.string().trim().max(1500).default(""),
  profileImage: imageUrlSchema.default(""),
  isExecutive: z.boolean().default(false),
  leadershipPosition: z.string().trim().max(100).default(""),
  visible: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(0),
});

export const divisionSchema = z.object({
  name: z.string().trim().min(2, "Division name is required").max(100),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Color must be a 6-digit hex code"),
  description: z.string().trim().min(4, "Description is required").max(1200),
  tags: z.array(z.string().trim().min(1).max(40)).max(8).default([]),
  leader: z.string().trim().max(120).default(""),
  image: imageUrlSchema.default(""),
  visible: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(0),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  description: z.string().trim().max(800).default(""),
  category: z.enum(["Community", "Workshops", "Events"]),
  imageUrl: imageUrlSchema.refine((v) => v.length > 0, "Image is required"),
  status: statusSchema.default("published"),
});

export const timelineSchema = z.object({
  step: z.string().trim().min(1).max(10),
  label: z.string().trim().min(1).max(40),
  year: z.string().trim().max(20).default(""),
  title: z.string().trim().min(2, "Title is required").max(140),
  description: z.string().trim().min(4, "Description is required").max(1500),
  tags: z.array(z.string().trim().min(1).max(40)).max(6).default([]),
  image: imageUrlSchema.default(""),
  status: statusSchema.default("published"),
  order: z.number().int().min(0).max(9999).default(0),
});

export const settingsSchema = z.object({
  siteTitle: z.string().trim().min(2).max(100),
  siteDescription: z.string().trim().min(4).max(300),
  contactEmail: z.string().trim().email(),
  contactLocation: z.string().trim().min(2).max(180),
  contactCity: z.string().trim().min(2).max(120),
  socialLinks: z.object({
    github: optionalUrlSchema.default(""),
    linkedin: optionalUrlSchema.default(""),
    telegram: optionalUrlSchema.default(""),
    instagram: optionalUrlSchema.default(""),
    x: optionalUrlSchema.default(""),
  }),
  logoUrl: imageUrlSchema.default("/csec-logo.png"),
  footerText: z.string().trim().max(200).default(""),
  footerSubtext: z.string().trim().max(200).default(""),
  heroHeadline: z.string().trim().min(2).max(160),
  heroSubtitle: z.string().trim().min(2).max(260),
  featuredAnnouncement: z.string().trim().max(260).default(""),
});

export function sanitizeRichText(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/on\w+="[^"]*"/gi, "")
    .replace(/on\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}
