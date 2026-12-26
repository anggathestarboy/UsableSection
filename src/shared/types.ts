export type PublishStatus = 'published' | 'draft';
export type UserRole = 'admin' | 'viewer';

export interface CategoryRecord {
  id: number;
  name: string;
  slug: string;
  description: string;
  status: PublishStatus;
  sectionCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SectionRecord {
  id: number;
  categoryId: number;
  categoryName?: string;
  categorySlug?: string;
  name: string;
  slug: string;
  description: string;
  htmlCode: string;
  previewMockData: string | null;
  previewImage: string | null;
  isFeatured: boolean;
  hasAntlers: boolean;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLogRecord {
  id: number;
  userEmail: string;
  action: string;
  entityType: 'category' | 'section';
  entityName: string;
  createdAt: string;
}

export interface AdminUser {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  role: UserRole;
}

export interface DashboardSummary {
  totalCategories: number;
  totalSections: number;
  publishedSections: number;
  draftSections: number;
  latestSections: SectionRecord[];
  recentActivities: ActivityLogRecord[];
}
