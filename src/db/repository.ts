import { and, count, desc, eq, ilike, ne, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { activityLogs, categories, sections, users } from './schema.ts';
import { SEED_CATEGORIES, SEED_SECTIONS } from './seedData.ts';
import { detectAntlers } from '../lib/antlers.ts';
import type {
  ActivityLogRecord,
  AdminUser,
  CategoryRecord,
  DashboardSummary,
  PublishStatus,
  SectionRecord,
  UserRole,
} from '../shared/types.ts';

function toIso(value: Date | string | null | undefined): string {
  if (!value) return new Date().toISOString();
  return value instanceof Date ? value.toISOString() : String(value);
}

function dbError(label: string, error: unknown): never {
  console.error(`Database error (${label}):`, error);
  throw new Error('Database operation failed. Please try again later.', {
    cause: error,
  });
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

let seedPromise: Promise<void> | null = null;

/**
 * Idempotent initial seed: runs once per server lifecycle when tables are empty.
 * Never overwrites existing user-managed categories or sections.
 */
export async function ensureInitialSeed(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const [{ value: catCount }] = await db
          .select({ value: count() })
          .from(categories);
        if (catCount === 0) {
          await db
            .insert(categories)
            .values(
              SEED_CATEGORIES.map((c) => ({
                name: c.name,
                slug: c.slug,
                description: c.description,
                status: c.status,
              })),
            )
            .onConflictDoNothing({ target: categories.slug });
        }

        const [{ value: secCount }] = await db
          .select({ value: count() })
          .from(sections);
        if (secCount === 0) {
          const allCats = await db.select().from(categories);
          const slugToId = new Map<string, number>();
          for (const cat of allCats) {
            slugToId.set(cat.slug, cat.id);
          }

          for (const sec of SEED_SECTIONS) {
            const categoryId = slugToId.get(sec.categorySlug);
            if (!categoryId) continue;
            await db
              .insert(sections)
              .values({
                categoryId,
                name: sec.name,
                slug: sec.slug,
                description: sec.description,
                htmlCode: sec.htmlCode,
                previewMockData: sec.previewMockData,
                previewImage: sec.previewImage,
                isFeatured: sec.isFeatured,
                hasAntlers: detectAntlers(sec.htmlCode),
                status: sec.status,
              })
              .onConflictDoNothing({ target: sections.slug });
          }

          await db.insert(activityLogs).values({
            userEmail: 'system',
            action: 'seeded',
            entityType: 'section',
            entityName: 'Initial Library Starter Set',
          });
        }
      } catch (error) {
        // Reset seedPromise so a subsequent request can retry if DB was warming up.
        seedPromise = null;
        console.error('Initial seed check failed:', error);
      }
    })();
  }
  await seedPromise;
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName: string | null,
): Promise<AdminUser> {
  try {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    const configuredAdminEmail = process.env['ADMIN_EMAIL']?.trim().toLowerCase();
    const isConfiguredAdmin =
      Boolean(configuredAdminEmail) &&
      email.trim().toLowerCase() === configuredAdminEmail;

    if (existing.length > 0) {
      const user = existing[0];
      const nextRole: UserRole =
        isConfiguredAdmin || user.role === 'admin' ? 'admin' : 'viewer';
      if (
        user.email !== email ||
        user.displayName !== displayName ||
        user.role !== nextRole
      ) {
        const [updated] = await db
          .update(users)
          .set({
            email,
            displayName,
            role: nextRole,
            updatedAt: new Date(),
          })
          .where(eq(users.id, user.id))
          .returning();
        return {
          id: updated.id,
          uid: updated.uid,
          email: updated.email,
          displayName: updated.displayName,
          role: updated.role === 'admin' ? 'admin' : 'viewer',
        };
      }
      return {
        id: user.id,
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        role: user.role === 'admin' ? 'admin' : 'viewer',
      };
    }

    // First verified user claims admin only if no admin account exists yet.
    const [{ value: adminCount }] = await db
      .select({ value: count() })
      .from(users)
      .where(eq(users.role, 'admin'));

    const role: UserRole =
      isConfiguredAdmin || adminCount === 0 ? 'admin' : 'viewer';

    const [created] = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName,
        role,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, displayName, updatedAt: new Date() },
      })
      .returning();

    return {
      id: created.id,
      uid: created.uid,
      email: created.email,
      displayName: created.displayName,
      role: created.role === 'admin' ? 'admin' : 'viewer',
    };
  } catch (error) {
    dbError('getOrCreateUser', error);
  }
}

export async function logActivity(
  user: AdminUser,
  action: 'created' | 'updated' | 'deleted',
  entityType: 'category' | 'section',
  entityName: string,
): Promise<void> {
  try {
    await db.insert(activityLogs).values({
      userId: user.id,
      userEmail: user.email,
      action,
      entityType,
      entityName,
    });
  } catch (error) {
    console.error('Activity log insert failed:', error);
  }
}

export async function listCategories(options?: {
  onlyPublished?: boolean;
}): Promise<CategoryRecord[]> {
  try {
    const onlyPublished = options?.onlyPublished ?? false;
    const rows = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        description: categories.description,
        status: categories.status,
        createdAt: categories.createdAt,
        updatedAt: categories.updatedAt,
        sectionCount: sql<number>`count(${sections.id})::int`,
      })
      .from(categories)
      .leftJoin(
        sections,
        onlyPublished
          ? and(
              eq(sections.categoryId, categories.id),
              eq(sections.status, 'published'),
            )
          : eq(sections.categoryId, categories.id),
      )
      .where(onlyPublished ? eq(categories.status, 'published') : undefined)
      .groupBy(categories.id)
      .orderBy(categories.name);

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      status: row.status === 'draft' ? 'draft' : 'published',
      sectionCount: Number(row.sectionCount ?? 0),
      createdAt: toIso(row.createdAt),
      updatedAt: toIso(row.updatedAt),
    }));
  } catch (error) {
    dbError('listCategories', error);
  }
}

export async function getCategoryBySlug(
  slug: string,
  onlyPublished = true,
): Promise<CategoryRecord | null> {
  try {
    const rows = await db
      .select()
      .from(categories)
      .where(
        onlyPublished
          ? and(eq(categories.slug, slug), eq(categories.status, 'published'))
          : eq(categories.slug, slug),
      )
      .limit(1);
    if (rows.length === 0) return null;
    const row = rows[0];
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      status: row.status === 'draft' ? 'draft' : 'published',
      createdAt: toIso(row.createdAt),
      updatedAt: toIso(row.updatedAt),
    };
  } catch (error) {
    dbError('getCategoryBySlug', error);
  }
}

export async function createCategory(input: {
  name: string;
  slug: string;
  description: string;
  status: PublishStatus;
}): Promise<CategoryRecord> {
  try {
    const [existing] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, input.slug))
      .limit(1);
    if (existing) {
      throw new Error('SLUG_CONFLICT');
    }

    const [created] = await db
      .insert(categories)
      .values({
        name: input.name,
        slug: input.slug,
        description: input.description,
        status: input.status,
      })
      .returning();

    return {
      id: created.id,
      name: created.name,
      slug: created.slug,
      description: created.description,
      status: created.status === 'draft' ? 'draft' : 'published',
      sectionCount: 0,
      createdAt: toIso(created.createdAt),
      updatedAt: toIso(created.updatedAt),
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'SLUG_CONFLICT') throw error;
    dbError('createCategory', error);
  }
}

export async function updateCategory(
  id: number,
  input: {
    name: string;
    slug: string;
    description: string;
    status: PublishStatus;
  },
): Promise<CategoryRecord | null> {
  try {
    const [conflict] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(and(eq(categories.slug, input.slug), ne(categories.id, id)))
      .limit(1);
    if (conflict) {
      throw new Error('SLUG_CONFLICT');
    }

    const [updated] = await db
      .update(categories)
      .set({
        name: input.name,
        slug: input.slug,
        description: input.description,
        status: input.status,
        updatedAt: new Date(),
      })
      .where(eq(categories.id, id))
      .returning();

    if (!updated) return null;
    return {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      description: updated.description,
      status: updated.status === 'draft' ? 'draft' : 'published',
      createdAt: toIso(updated.createdAt),
      updatedAt: toIso(updated.updatedAt),
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'SLUG_CONFLICT') throw error;
    dbError('updateCategory', error);
  }
}

export async function deleteCategory(id: number): Promise<CategoryRecord | null> {
  try {
    const [{ value: secCount }] = await db
      .select({ value: count() })
      .from(sections)
      .where(eq(sections.categoryId, id));
    if (secCount > 0) {
      throw new Error('CATEGORY_NOT_EMPTY');
    }

    const [deleted] = await db
      .delete(categories)
      .where(eq(categories.id, id))
      .returning();
    if (!deleted) return null;
    return {
      id: deleted.id,
      name: deleted.name,
      slug: deleted.slug,
      description: deleted.description,
      status: deleted.status === 'draft' ? 'draft' : 'published',
      createdAt: toIso(deleted.createdAt),
      updatedAt: toIso(deleted.updatedAt),
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'CATEGORY_NOT_EMPTY') {
      throw error;
    }
    dbError('deleteCategory', error);
  }
}

export async function listSections(options?: {
  onlyPublished?: boolean;
  categorySlug?: string;
  search?: string;
  featuredOnly?: boolean;
  limit?: number;
}): Promise<SectionRecord[]> {
  try {
    const conditions = [];
    if (options?.onlyPublished) {
      conditions.push(eq(sections.status, 'published'));
      conditions.push(eq(categories.status, 'published'));
    }
    if (options?.categorySlug) {
      conditions.push(eq(categories.slug, options.categorySlug));
    }
    if (options?.featuredOnly) {
      conditions.push(eq(sections.isFeatured, true));
    }
    if (options?.search && options.search.trim()) {
      const pattern = `%${options.search.trim()}%`;
      conditions.push(
        or(
          ilike(sections.name, pattern),
          ilike(sections.description, pattern),
          ilike(categories.name, pattern),
        ),
      );
    }

    const baseQuery = db
      .select({
        id: sections.id,
        categoryId: sections.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        name: sections.name,
        slug: sections.slug,
        description: sections.description,
        htmlCode: sections.htmlCode,
        previewMockData: sections.previewMockData,
        previewImage: sections.previewImage,
        isFeatured: sections.isFeatured,
        hasAntlers: sections.hasAntlers,
        status: sections.status,
        createdAt: sections.createdAt,
        updatedAt: sections.updatedAt,
      })
      .from(sections)
      .innerJoin(categories, eq(sections.categoryId, categories.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(sections.createdAt), desc(sections.id));

    const rows = options?.limit ? await baseQuery.limit(options.limit) : await baseQuery;

    return rows.map((row) => ({
      id: row.id,
      categoryId: row.categoryId,
      categoryName: row.categoryName,
      categorySlug: row.categorySlug,
      name: row.name,
      slug: row.slug,
      description: row.description,
      htmlCode: row.htmlCode,
      previewMockData: row.previewMockData,
      previewImage: row.previewImage,
      isFeatured: row.isFeatured,
      hasAntlers: row.hasAntlers,
      status: row.status === 'draft' ? 'draft' : 'published',
      createdAt: toIso(row.createdAt),
      updatedAt: toIso(row.updatedAt),
    }));
  } catch (error) {
    dbError('listSections', error);
  }
}

export async function getSectionBySlug(
  slug: string,
  onlyPublished = true,
): Promise<SectionRecord | null> {
  try {
    const conditions = [eq(sections.slug, slug)];
    if (onlyPublished) {
      conditions.push(eq(sections.status, 'published'));
      conditions.push(eq(categories.status, 'published'));
    }

    const rows = await db
      .select({
        id: sections.id,
        categoryId: sections.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        name: sections.name,
        slug: sections.slug,
        description: sections.description,
        htmlCode: sections.htmlCode,
        previewMockData: sections.previewMockData,
        previewImage: sections.previewImage,
        isFeatured: sections.isFeatured,
        hasAntlers: sections.hasAntlers,
        status: sections.status,
        createdAt: sections.createdAt,
        updatedAt: sections.updatedAt,
      })
      .from(sections)
      .innerJoin(categories, eq(sections.categoryId, categories.id))
      .where(and(...conditions))
      .limit(1);

    if (rows.length === 0) return null;
    const row = rows[0];
    return {
      id: row.id,
      categoryId: row.categoryId,
      categoryName: row.categoryName,
      categorySlug: row.categorySlug,
      name: row.name,
      slug: row.slug,
      description: row.description,
      htmlCode: row.htmlCode,
      previewMockData: row.previewMockData,
      previewImage: row.previewImage,
      isFeatured: row.isFeatured,
      hasAntlers: row.hasAntlers,
      status: row.status === 'draft' ? 'draft' : 'published',
      createdAt: toIso(row.createdAt),
      updatedAt: toIso(row.updatedAt),
    };
  } catch (error) {
    dbError('getSectionBySlug', error);
  }
}

export async function getSectionById(id: number): Promise<SectionRecord | null> {
  try {
    const rows = await db
      .select({
        id: sections.id,
        categoryId: sections.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        name: sections.name,
        slug: sections.slug,
        description: sections.description,
        htmlCode: sections.htmlCode,
        previewMockData: sections.previewMockData,
        previewImage: sections.previewImage,
        isFeatured: sections.isFeatured,
        hasAntlers: sections.hasAntlers,
        status: sections.status,
        createdAt: sections.createdAt,
        updatedAt: sections.updatedAt,
      })
      .from(sections)
      .innerJoin(categories, eq(sections.categoryId, categories.id))
      .where(eq(sections.id, id))
      .limit(1);

    if (rows.length === 0) return null;
    const row = rows[0];
    return {
      id: row.id,
      categoryId: row.categoryId,
      categoryName: row.categoryName,
      categorySlug: row.categorySlug,
      name: row.name,
      slug: row.slug,
      description: row.description,
      htmlCode: row.htmlCode,
      previewMockData: row.previewMockData,
      previewImage: row.previewImage,
      isFeatured: row.isFeatured,
      hasAntlers: row.hasAntlers,
      status: row.status === 'draft' ? 'draft' : 'published',
      createdAt: toIso(row.createdAt),
      updatedAt: toIso(row.updatedAt),
    };
  } catch (error) {
    dbError('getSectionById', error);
  }
}

export async function createSection(input: {
  categoryId: number;
  name: string;
  slug: string;
  description: string;
  htmlCode: string;
  previewMockData: string | null;
  previewImage: string | null;
  isFeatured: boolean;
  status: PublishStatus;
}): Promise<SectionRecord> {
  try {
    const [existingCat] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, input.categoryId))
      .limit(1);
    if (!existingCat) {
      throw new Error('CATEGORY_NOT_FOUND');
    }

    const [conflict] = await db
      .select({ id: sections.id })
      .from(sections)
      .where(eq(sections.slug, input.slug))
      .limit(1);
    if (conflict) {
      throw new Error('SLUG_CONFLICT');
    }

    const [created] = await db
      .insert(sections)
      .values({
        categoryId: input.categoryId,
        name: input.name,
        slug: input.slug,
        description: input.description,
        htmlCode: input.htmlCode,
        previewMockData: input.previewMockData,
        previewImage: input.previewImage,
        isFeatured: input.isFeatured,
        hasAntlers: detectAntlers(input.htmlCode),
        status: input.status,
      })
      .returning();

    const full = await getSectionById(created.id);
    if (!full) throw new Error('Failed to load created section');
    return full;
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === 'SLUG_CONFLICT' ||
        error.message === 'CATEGORY_NOT_FOUND')
    ) {
      throw error;
    }
    dbError('createSection', error);
  }
}

export async function updateSection(
  id: number,
  input: {
    categoryId: number;
    name: string;
    slug: string;
    description: string;
    htmlCode: string;
    previewMockData: string | null;
    previewImage: string | null;
    isFeatured: boolean;
    status: PublishStatus;
  },
): Promise<SectionRecord | null> {
  try {
    const [existingCat] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, input.categoryId))
      .limit(1);
    if (!existingCat) {
      throw new Error('CATEGORY_NOT_FOUND');
    }

    const [conflict] = await db
      .select({ id: sections.id })
      .from(sections)
      .where(and(eq(sections.slug, input.slug), ne(sections.id, id)))
      .limit(1);
    if (conflict) {
      throw new Error('SLUG_CONFLICT');
    }

    const [updated] = await db
      .update(sections)
      .set({
        categoryId: input.categoryId,
        name: input.name,
        slug: input.slug,
        description: input.description,
        htmlCode: input.htmlCode,
        previewMockData: input.previewMockData,
        previewImage: input.previewImage,
        isFeatured: input.isFeatured,
        hasAntlers: detectAntlers(input.htmlCode),
        status: input.status,
        updatedAt: new Date(),
      })
      .where(eq(sections.id, id))
      .returning();

    if (!updated) return null;
    return await getSectionById(updated.id);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === 'SLUG_CONFLICT' ||
        error.message === 'CATEGORY_NOT_FOUND')
    ) {
      throw error;
    }
    dbError('updateSection', error);
  }
}

export async function deleteSection(id: number): Promise<SectionRecord | null> {
  try {
    const [deleted] = await db
      .delete(sections)
      .where(eq(sections.id, id))
      .returning();
    if (!deleted) return null;
    return {
      id: deleted.id,
      categoryId: deleted.categoryId,
      name: deleted.name,
      slug: deleted.slug,
      description: deleted.description,
      htmlCode: deleted.htmlCode,
      previewMockData: deleted.previewMockData,
      previewImage: deleted.previewImage,
      isFeatured: deleted.isFeatured,
      hasAntlers: deleted.hasAntlers,
      status: deleted.status === 'draft' ? 'draft' : 'published',
      createdAt: toIso(deleted.createdAt),
      updatedAt: toIso(deleted.updatedAt),
    };
  } catch (error) {
    dbError('deleteSection', error);
  }
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  try {
    const [{ value: totalCategories }] = await db
      .select({ value: count() })
      .from(categories);
    const [{ value: totalSections }] = await db
      .select({ value: count() })
      .from(sections);
    const [{ value: publishedSections }] = await db
      .select({ value: count() })
      .from(sections)
      .where(eq(sections.status, 'published'));
    const [{ value: draftSections }] = await db
      .select({ value: count() })
      .from(sections)
      .where(eq(sections.status, 'draft'));

    const latestSections = await listSections({ limit: 5 });

    const logs = await db
      .select()
      .from(activityLogs)
      .orderBy(desc(activityLogs.createdAt), desc(activityLogs.id))
      .limit(8);

    const recentActivities: ActivityLogRecord[] = logs.map((row) => ({
      id: row.id,
      userEmail: row.userEmail,
      action: row.action,
      entityType: row.entityType === 'category' ? 'category' : 'section',
      entityName: row.entityName,
      createdAt: toIso(row.createdAt),
    }));

    return {
      totalCategories,
      totalSections,
      publishedSections,
      draftSections,
      latestSections,
      recentActivities,
    };
  } catch (error) {
    dbError('getDashboardSummary', error);
  }
}
