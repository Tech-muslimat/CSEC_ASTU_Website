export type AdminRole = "super_admin" | "editor";
export type ContentStatus = "draft" | "published";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  createdAt: string;
  lastLoginAt?: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  category: string;
  kind: "event" | "project";
  coverImage: string;
  status: ContentStatus;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: string;
  category: string;
  publishedAt: string;
  status: ContentStatus;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MemberItem {
  id: string;
  fullName: string;
  role: string;
  department: string;
  bio: string;
  profileImage: string;
  isExecutive: boolean;
  leadershipPosition: string;
  visible: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface DivisionItem {
  id: string;
  name: string;
  color: string;
  description: string;
  tags: string[];
  leader: string;
  image: string;
  visible: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  category: "Community" | "Workshops" | "Events";
  imageUrl: string;
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TimelineMilestone {
  id: string;
  step: string;
  label: string;
  year: string;
  title: string;
  description: string;
  tags: string[];
  image: string;
  status: ContentStatus;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface WebsiteSettings {
  siteTitle: string;
  siteDescription: string;
  contactEmail: string;
  contactLocation: string;
  contactCity: string;
  socialLinks: {
    github: string;
    linkedin: string;
    telegram: string;
    instagram: string;
    x: string;
  };
  logoUrl: string;
  footerText: string;
  footerSubtext: string;
  heroHeadline: string;
  heroSubtitle: string;
  featuredAnnouncement: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  action: "create" | "update" | "delete" | "login" | "logout" | "setup" | "upload";
  resource: string;
  resourceId?: string;
  summary: string;
  createdAt: string;
}

export interface OverviewResponse {
  stats: {
    totalPublishedEvents: number;
    upcomingEvents: number;
    totalNews: number;
    totalMembers: number;
    totalGallery: number;
    totalDivisions: number;
    totalTimeline: number;
    draftCount: number;
  };
  recentPublished: Array<{
    id: string;
    type: string;
    title: string;
    updatedAt: string;
    href: string;
  }>;
  recentActivities: ActivityLog[];
}

export interface PublicContentResponse {
  events: EventItem[];
  news: NewsArticle[];
  members: MemberItem[];
  divisions: DivisionItem[];
  gallery: GalleryItem[];
  timeline: TimelineMilestone[];
  settings: WebsiteSettings;
}
