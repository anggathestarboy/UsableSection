/**
 * Statamic Antlers detection and safe, non-executing mock preview renderer.
 * Never alters stored source code. Strips executable tags/handlers from preview HTML.
 */

export const DEFAULT_ANTLERS_MOCK_DATA: Record<string, unknown> = {
  nav: {
    breadcrumbs: [
      { title: 'Home', url: '#home', is_current: false },
      { title: 'Solutions', url: '#solutions', is_current: false },
      { title: 'Sustainability', url: '#sustainability', is_current: true },
    ],
  },
  headers_hero: 'Building Sustainable Value for Generations',
  description_hero:
    'A disciplined approach to low-carbon engineering, transparent governance, and long-term value across every community we serve.',
  title: 'Sustainability Overview',
  description:
    'Explore our engineering roadmap, measurable targets, and annual transparency reports.',
  url: '#preview',
  image_hero: {
    url: '/src/assets/images/hero_modern_campus_1798253550511.jpg',
    alt: 'Modern architectural campus surrounded by minimalist landscaping',
    title: 'Headquarters Overview',
    width: '1200',
    height: '800',
    loading: 'lazy',
  },
  collection: {
    articles: [
      {
        title: 'Designing with Tailwind v4 Utility Tokens',
        excerpt: 'How to keep design tokens synchronized across HTML templates and CMS views.',
        url: '#article-1',
        date: '14 Oct 2026',
      },
      {
        title: 'Zero-JS Navigation Patterns',
        excerpt: 'Accessible header and breadcrumb layouts that ship without client overhead.',
        url: '#article-2',
        date: '08 Oct 2026',
      },
      {
        title: 'Structuring Antlers Partials for Scale',
        excerpt: 'Practical conventions for composable Statamic templates in team repositories.',
        url: '#article-3',
        date: '01 Oct 2026',
      },
    ],
  },
};

export function detectAntlers(source: string): boolean {
  return /\{\{[\s\S]*?\}\}/.test(source);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '#';
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:')
  ) {
    return '#';
  }
  return trimmed;
}

function resolvePath(
  context: Record<string, unknown>,
  pathExpr: string,
): unknown {
  const parts = pathExpr.trim().split(':');
  let current: unknown = context;
  for (const part of parts) {
    if (current === null || current === undefined) return undefined;
    if (typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

function parseMockData(rawJson?: string | null): Record<string, unknown> {
  if (!rawJson || !rawJson.trim()) return DEFAULT_ANTLERS_MOCK_DATA;
  try {
    const parsed = JSON.parse(rawJson);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ...DEFAULT_ANTLERS_MOCK_DATA, ...(parsed as Record<string, unknown>) };
    }
  } catch {
    // Fallback to default mock data silently if user JSON is incomplete during typing.
  }
  return DEFAULT_ANTLERS_MOCK_DATA;
}

function evalExpression(
  expr: string,
  context: Record<string, unknown>,
): string {
  const options = expr.split('??').map((s) => s.trim());
  for (const opt of options) {
    if (
      (opt.startsWith("'") && opt.endsWith("'")) ||
      (opt.startsWith('"') && opt.endsWith('"'))
    ) {
      return opt.slice(1, -1);
    }
    const val = resolvePath(context, opt);
    if (val !== undefined && val !== null && val !== '') {
      if (typeof val === 'object') {
        const obj = val as Record<string, unknown>;
        if (typeof obj['url'] === 'string') return obj['url'];
        continue;
      }
      return String(val);
    }
  }
  return '';
}

function evalCondition(
  expr: string,
  context: Record<string, unknown>,
): boolean {
  const trimmed = expr.trim();
  if (trimmed.startsWith('!')) {
    return !evalCondition(trimmed.slice(1), context);
  }
  const val = resolvePath(context, trimmed);
  if (Array.isArray(val)) return val.length > 0;
  return Boolean(val);
}

function renderBlock(
  template: string,
  context: Record<string, unknown>,
): { html: string; hasUnresolved: boolean } {
  let output = template;

  // 1. Handle known pair tags like {{ nav:breadcrumbs }}...{{ /nav:breadcrumbs }} or {{ collection:articles }}...{{ /collection:articles }}
  const pairRegex = /\{\{\s*([a-zA-Z0-9_:]+)\s*\}\}([\s\S]*?)\{\{\s*\/\1\s*\}\}/g;
  let guard = 0;
  while (pairRegex.test(output) && guard < 12) {
    guard++;
    output = output.replace(pairRegex, (_match, tag: string, inner: string) => {
      if (tag === 'if') return _match;
      const resolved = resolvePath(context, tag);
      if (Array.isArray(resolved)) {
        return resolved
          .map((item) => {
            const itemCtx =
              item && typeof item === 'object'
                ? { ...context, ...(item as Record<string, unknown>) }
                : context;
            return renderBlock(inner, itemCtx).html;
          })
          .join('');
      }
      return inner;
    });
  }

  // 2. Handle {{ if cond }}...{{ else }}...{{ /if }}
  const ifRegex =
    /\{\{\s*if\s+([^}]+?)\s*\}\}([\s\S]*?)(?:\{\{\s*else\s*\}\}([\s\S]*?))?\{\{\s*\/if\s*\}\}/g;
  guard = 0;
  while (ifRegex.test(output) && guard < 12) {
    guard++;
    output = output.replace(
      ifRegex,
      (_match, cond: string, truthy: string, falsy: string | undefined) => {
        return evalCondition(cond, context) ? truthy : falsy ?? '';
      },
    );
  }

  // 3. Handle single expression tags {{ ... }}
  let hasUnresolved = false;
  output = output.replace(/\{\{\s*([\s\S]*?)\s*\}\}/g, (_match, expr: string) => {
    const trimmed = expr.trim();
    if (!trimmed) return '';
    const resolved = evalExpression(trimmed, context);
    if (resolved !== '') {
      const lowerKey = trimmed.toLowerCase();
      const safe =
        lowerKey.includes('url') || lowerKey.startsWith('image_')
          ? sanitizeUrl(resolved)
          : resolved;
      return escapeHtml(safe);
    }
    hasUnresolved = true;
    return escapeHtml(`[${trimmed}]`);
  });

  return { html: output, hasUnresolved };
}

/**
 * Strips executable script elements, inline event handlers, and unsafe URLs
 * so previews remain safe even before entering the sandboxed iframe.
 */
export function sanitizePreviewHtml(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<script\b[^>]*\/?>/gi, '')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object\b[^>]*>[\s\S]*?<\/object>/gi, '')
    .replace(/<embed\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /(href|src)\s*=\s*(["'])\s*(javascript|vbscript|data):[^"']*\2/gi,
      '$1="#"',
    );
}

/**
 * Converts local root-relative asset paths (/src/assets/...) to full origin URLs
 * so images load cleanly inside srcDoc iframes.
 */
function absolutizeLocalAssets(html: string, origin?: string): string {
  if (!origin) return html;
  const cleanOrigin = origin.replace(/\/$/, '');
  return html.replace(
    /(src|href)=("|')(\/src\/assets\/[^"']+)\2/gi,
    (_m, attr: string, quote: string, path: string) =>
      `${attr}=${quote}${cleanOrigin}${path}${quote}`,
  );
}

export interface PreviewRenderResult {
  html: string;
  isAntlers: boolean;
  hasUnresolved: boolean;
}

export function renderPreviewHtml(
  rawSource: string,
  mockDataJson?: string | null,
  mode: 'mock' | 'placeholders' = 'mock',
  origin?: string,
): PreviewRenderResult {
  const isAntlers = detectAntlers(rawSource);

  let rendered = rawSource;
  let hasUnresolved = false;

  if (isAntlers && mode === 'mock') {
    const mockData = parseMockData(mockDataJson);
    const result = renderBlock(rawSource, mockData);
    rendered = result.html;
    hasUnresolved = result.hasUnresolved;
  }

  const sanitized = sanitizePreviewHtml(rendered);
  return {
    html: absolutizeLocalAssets(sanitized, origin),
    isAntlers,
    hasUnresolved,
  };
}
