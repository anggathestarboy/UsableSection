import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import {
  createCategory,
  createSection,
  deleteCategory,
  deleteSection,
  ensureInitialSeed,
  getCategoryBySlug,
  getDashboardSummary,
  getSectionBySlug,
  listCategories,
  listSections,
  logActivity,
  slugify,
  updateCategory,
  updateSection,
} from './src/db/repository.ts';
import {
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProd = process.env['NODE_ENV'] === 'production';
const PORT = Number(process.env['PORT'] ?? 3000);

function isSafeImageUrl(value: string | null | undefined): boolean {
  if (!value || !value.trim()) return true;
  const trimmed = value.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters.').max(80),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug must be at least 2 characters.')
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  description: z.string().trim().max(400).default(''),
  status: z.enum(['published', 'draft']).default('published'),
});

const sectionSchema = z.object({
  categoryId: z.coerce.number().int().positive('Please select a category.'),
  name: z.string().trim().min(2, 'Section name must be at least 2 characters.').max(120),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug must be at least 2 characters.')
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  description: z.string().trim().max(600).default(''),
  htmlCode: z.string().min(1, 'HTML source code is required.').max(200000),
  previewMockData: z
    .string()
    .max(50000)
    .nullable()
    .optional()
    .transform((v) => (v && v.trim() ? v : null))
    .refine((v) => {
      if (!v) return true;
      try {
        const parsed = JSON.parse(v);
        return Boolean(parsed && typeof parsed === 'object' && !Array.isArray(parsed));
      } catch {
        return false;
      }
    }, 'Preview mock data must be a valid JSON object.'),
  previewImage: z
    .string()
    .max(500)
    .nullable()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null))
    .refine(isSafeImageUrl, 'Preview image must be a relative path or http/https URL.'),
  isFeatured: z.boolean().default(false),
  status: z.enum(['published', 'draft']).default('published'),
});

function parseIdParam(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Ensure initial sample categories/sections on first API hit (lazy, non-blocking at import).
  const withSeed: express.RequestHandler = async (_req, _res, next) => {
    await ensureInitialSeed();
    next();
  };

  // --- PUBLIC API ---
  app.get('/api/categories', withSeed, async (_req, res) => {
    try {
      const data = await listCategories({ onlyPublished: true });
      res.json({ categories: data });
    } catch (error) {
      console.error('GET /api/categories failed:', error);
      res.status(500).json({ error: 'Failed to load categories.' });
    }
  });

  app.get('/api/categories/:slug', withSeed, async (req, res) => {
    try {
      const slug = slugify(String(req.params['slug'] ?? ''));
      const category = await getCategoryBySlug(slug, true);
      if (!category) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }
      const items = await listSections({
        onlyPublished: true,
        categorySlug: category.slug,
      });
      res.json({ category, sections: items });
    } catch (error) {
      console.error('GET /api/categories/:slug failed:', error);
      res.status(500).json({ error: 'Failed to load category.' });
    }
  });

  app.get('/api/sections', withSeed, async (req, res) => {
    try {
      const categorySlug =
        typeof req.query['category'] === 'string' && req.query['category'].trim()
          ? req.query['category'].trim()
          : undefined;
      const search =
        typeof req.query['search'] === 'string' ? req.query['search'] : undefined;
      const featuredOnly = req.query['featured'] === 'true';
      const limitRaw =
        typeof req.query['limit'] === 'string' ? Number(req.query['limit']) : undefined;
      const limit =
        limitRaw && Number.isInteger(limitRaw) && limitRaw > 0 && limitRaw <= 100
          ? limitRaw
          : undefined;

      const items = await listSections({
        onlyPublished: true,
        categorySlug,
        search,
        featuredOnly,
        limit,
      });
      res.json({ sections: items });
    } catch (error) {
      console.error('GET /api/sections failed:', error);
      res.status(500).json({ error: 'Failed to load sections.' });
    }
  });

  app.get('/api/sections/:slug', withSeed, async (req, res) => {
    try {
      const slug = String(req.params['slug'] ?? '').trim();
      const item = await getSectionBySlug(slug, true);
      if (!item) {
        res.status(404).json({ error: 'Section not found.' });
        return;
      }
      res.json({ section: item });
    } catch (error) {
      console.error('GET /api/sections/:slug failed:', error);
      res.status(500).json({ error: 'Failed to load section.' });
    }
  });

  // --- AUTH & ADMIN SESSION ---
  app.get('/api/admin/me', requireAuth, async (req: AuthRequest, res) => {
    res.json({ user: req.appUser });
  });

  // --- PROTECTED ADMIN API ---
  app.get(
    '/api/admin/dashboard',
    requireAuth,
    requireAdmin,
    withSeed,
    async (_req, res) => {
      try {
        const summary = await getDashboardSummary();
        res.json(summary);
      } catch (error) {
        console.error('GET /api/admin/dashboard failed:', error);
        res.status(500).json({ error: 'Failed to load dashboard summary.' });
      }
    },
  );

  app.get(
    '/api/admin/categories',
    requireAuth,
    requireAdmin,
    withSeed,
    async (_req, res) => {
      try {
        const data = await listCategories({ onlyPublished: false });
        res.json({ categories: data });
      } catch (error) {
        console.error('GET /api/admin/categories failed:', error);
        res.status(500).json({ error: 'Failed to load categories.' });
      }
    },
  );

  app.post(
    '/api/admin/categories',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const body = {
        ...req.body,
        slug: req.body?.slug ? slugify(String(req.body.slug)) : slugify(String(req.body?.name ?? '')),
      };
      const parsed = categorySchema.safeParse(body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' });
        return;
      }
      try {
        const created = await createCategory(parsed.data);
        await logActivity(req.appUser!, 'created', 'category', created.name);
        res.status(201).json({ category: created });
      } catch (error) {
        if (error instanceof Error && error.message === 'SLUG_CONFLICT') {
          res.status(409).json({ error: 'A category with this slug already exists.' });
          return;
        }
        res.status(500).json({ error: 'Failed to create category.' });
      }
    },
  );

  app.put(
    '/api/admin/categories/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parseIdParam(String(req.params['id'] ?? ''));
      if (!id) {
        res.status(400).json({ error: 'Invalid category ID.' });
        return;
      }
      const body = {
        ...req.body,
        slug: req.body?.slug ? slugify(String(req.body.slug)) : slugify(String(req.body?.name ?? '')),
      };
      const parsed = categorySchema.safeParse(body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' });
        return;
      }
      try {
        const updated = await updateCategory(id, parsed.data);
        if (!updated) {
          res.status(404).json({ error: 'Category not found.' });
          return;
        }
        await logActivity(req.appUser!, 'updated', 'category', updated.name);
        res.json({ category: updated });
      } catch (error) {
        if (error instanceof Error && error.message === 'SLUG_CONFLICT') {
          res.status(409).json({ error: 'A category with this slug already exists.' });
          return;
        }
        res.status(500).json({ error: 'Failed to update category.' });
      }
    },
  );

  app.delete(
    '/api/admin/categories/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parseIdParam(String(req.params['id'] ?? ''));
      if (!id) {
        res.status(400).json({ error: 'Invalid category ID.' });
        return;
      }
      try {
        const deleted = await deleteCategory(id);
        if (!deleted) {
          res.status(404).json({ error: 'Category not found.' });
          return;
        }
        await logActivity(req.appUser!, 'deleted', 'category', deleted.name);
        res.json({ deleted });
      } catch (error) {
        if (error instanceof Error && error.message === 'CATEGORY_NOT_EMPTY') {
          res.status(409).json({
            error: 'Cannot delete a category that still contains sections. Reassign or delete its sections first.',
          });
          return;
        }
        res.status(500).json({ error: 'Failed to delete category.' });
      }
    },
  );

  app.get(
    '/api/admin/sections',
    requireAuth,
    requireAdmin,
    withSeed,
    async (req, res) => {
      try {
        const search =
          typeof req.query['search'] === 'string' ? req.query['search'] : undefined;
        const categorySlug =
          typeof req.query['category'] === 'string' && req.query['category'].trim()
            ? req.query['category'].trim()
            : undefined;
        const data = await listSections({
          onlyPublished: false,
          search,
          categorySlug,
        });
        res.json({ sections: data });
      } catch (error) {
        console.error('GET /api/admin/sections failed:', error);
        res.status(500).json({ error: 'Failed to load sections.' });
      }
    },
  );

  app.post(
    '/api/admin/sections',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const body = {
        ...req.body,
        slug: req.body?.slug ? slugify(String(req.body.slug)) : slugify(String(req.body?.name ?? '')),
      };
      const parsed = sectionSchema.safeParse(body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' });
        return;
      }
      try {
        const created = await createSection(parsed.data);
        await logActivity(req.appUser!, 'created', 'section', created.name);
        res.status(201).json({ section: created });
      } catch (error) {
        if (error instanceof Error && error.message === 'SLUG_CONFLICT') {
          res.status(409).json({ error: 'A section with this slug already exists.' });
          return;
        }
        if (error instanceof Error && error.message === 'CATEGORY_NOT_FOUND') {
          res.status(400).json({ error: 'Selected category does not exist.' });
          return;
        }
        res.status(500).json({ error: 'Failed to create section.' });
      }
    },
  );

  app.put(
    '/api/admin/sections/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parseIdParam(String(req.params['id'] ?? ''));
      if (!id) {
        res.status(400).json({ error: 'Invalid section ID.' });
        return;
      }
      const body = {
        ...req.body,
        slug: req.body?.slug ? slugify(String(req.body.slug)) : slugify(String(req.body?.name ?? '')),
      };
      const parsed = sectionSchema.safeParse(body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' });
        return;
      }
      try {
        const updated = await updateSection(id, parsed.data);
        if (!updated) {
          res.status(404).json({ error: 'Section not found.' });
          return;
        }
        await logActivity(req.appUser!, 'updated', 'section', updated.name);
        res.json({ section: updated });
      } catch (error) {
        if (error instanceof Error && error.message === 'SLUG_CONFLICT') {
          res.status(409).json({ error: 'A section with this slug already exists.' });
          return;
        }
        if (error instanceof Error && error.message === 'CATEGORY_NOT_FOUND') {
          res.status(400).json({ error: 'Selected category does not exist.' });
          return;
        }
        res.status(500).json({ error: 'Failed to update section.' });
      }
    },
  );

  app.delete(
    '/api/admin/sections/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parseIdParam(String(req.params['id'] ?? ''));
      if (!id) {
        res.status(400).json({ error: 'Invalid section ID.' });
        return;
      }
      try {
        const deleted = await deleteSection(id);
        if (!deleted) {
          res.status(404).json({ error: 'Section not found.' });
          return;
        }
        await logActivity(req.appUser!, 'deleted', 'section', deleted.name);
        res.json({ deleted });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete section.' });
      }
    },
  );

  // --- VITE / STATIC FRONTEND ---
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Usable Section server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
