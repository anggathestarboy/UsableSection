export interface SeedCategory {
  name: string;
  slug: string;
  description: string;
  status: 'published' | 'draft';
}

export interface SeedSection {
  categorySlug: string;
  name: string;
  slug: string;
  description: string;
  htmlCode: string;
  previewMockData: string | null;
  previewImage: string | null;
  isFeatured: boolean;
  status: 'published' | 'draft';
}

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    name: 'Hero Sections',
    slug: 'hero-sections',
    description: 'High-impact opening banners with clear typography, breadcrumbs, media frames, and primary calls to action.',
    status: 'published',
  },
  {
    name: 'Navigation',
    slug: 'navigation',
    description: 'Responsive top navigation bars, breadcrumbs, and directional link systems built with pure HTML.',
    status: 'published',
  },
  {
    name: 'Headers',
    slug: 'headers',
    description: 'Page title headers, section introductions, and compact workspace toolbars.',
    status: 'published',
  },
  {
    name: 'Footers',
    slug: 'footers',
    description: 'Structured multi-column footers, legal strips, and minimalist copyright layouts.',
    status: 'published',
  },
  {
    name: 'Cards',
    slug: 'cards',
    description: 'Article listings, editorial summaries, and content containers with balanced density.',
    status: 'published',
  },
  {
    name: 'Forms',
    slug: 'forms',
    description: 'Accessible contact forms, inquiry blocks, and structured field groups ready for backend wiring.',
    status: 'published',
  },
  {
    name: 'Authentication',
    slug: 'authentication',
    description: 'Clean sign-in, registration, and password reset screens tailored for product teams.',
    status: 'published',
  },
  {
    name: 'Testimonials',
    slug: 'testimonials',
    description: 'Editorial customer quotes and attributable proof blocks without visual clutter.',
    status: 'published',
  },
  {
    name: 'Pricing',
    slug: 'pricing',
    description: 'Transparent comparison matrices and structured tier grids for SaaS and digital products.',
    status: 'published',
  },
  {
    name: 'Features',
    slug: 'features',
    description: 'Product capability grids, split image highlights, and workflow breakdown sections.',
    status: 'published',
  },
  {
    name: 'E-commerce',
    slug: 'e-commerce',
    description: 'Product cards, merchandising rows, and crisp storefront blocks.',
    status: 'published',
  },
  {
    name: 'Dashboard',
    slug: 'dashboard',
    description: 'Compact metric rows, data table headers, and admin interface building blocks.',
    status: 'published',
  },
  {
    name: 'Marketing',
    slug: 'marketing',
    description: 'Focused announcement strips, CTA banners, and conversion-ready sections.',
    status: 'published',
  },
];

// Stored character-for-character verbatim as requested.
export const BREADCRUMB_HERO_ANTLERS_CODE = `<div class="container mx-auto px-5 xl:px-0 flex flex-col md:flex-row justify-between items-start gap-6 lg:gap-5 py-14">
    <div class="w-full md:w-[50%] lg:w-[43%] md:py-8">
        <div class="">
            <ul class="flex items-center gap-3">
                {{ nav:breadcrumbs }}
                <li class="cursor-pointer {{ if is_current }}text-inalum-blue-1 paragraph-14-semibold{{ else }}text-gray-700 hover:text-apple-500 paragraph-14{{ /if }}">
                    <a class="line-clamp-1" href="{{ url }}">{{ title }}</a>
                </li>
                <svg class="last:hidden shrink-0" width="8" height="9" viewBox="0 0 8 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0.75 8.25L4.5 4.5L0.75 0.75" stroke="#D0D5DD" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                {{ /nav:breadcrumbs }}
            </ul>
        </div>
        <h1 class="heading-40-semibold text-primary-3 mt-5 md:mt-8 lg:mt-16">{{ headers_hero }}</h1>
        <div class="mt-4 paragraph-14 text-gray-800">{{ description_hero }}</div>
    </div>
    <div class="w-full md:w-[50%] lg:w-[46%]">
        <img
            src="{{ image_hero ?? '-' }}"
            alt="{{ image_hero:alt ?? title ?? '-' }}"
            title="{{ image_hero:title ?? title ?? '-' }}"
            width="{{ image_hero:width ?? '-' }}"
            height="{{ image_hero:height ?? '-' }}"
            loading="{{ image_hero:loading ?? 'lazy' }}"
            class="w-full h-63 md:h-98 object-cover rounded-xl bg-zinc-100"
        />
    </div>
</div>`;

export const SEED_SECTIONS: SeedSection[] = [
  {
    categorySlug: 'hero-sections',
    name: 'Breadcrumb Hero with Image',
    slug: 'breadcrumb-hero-with-image',
    description:
      'A responsive hero section featuring breadcrumb navigation, heading, description, and a large image. Built with Tailwind CSS and Statamic Antlers.',
    htmlCode: BREADCRUMB_HERO_ANTLERS_CODE,
    previewMockData: JSON.stringify(
      {
        nav: {
          breadcrumbs: [
            { title: 'Home', url: '#home', is_current: false },
            { title: 'Corporate', url: '#corporate', is_current: false },
            { title: 'Sustainability', url: '#sustainability', is_current: true },
          ],
        },
        headers_hero: 'Engineering Clean Value for the Next Decade',
        description_hero:
          'We combine disciplined industrial standards with transparent environmental reporting to build durable infrastructure across every region we operate.',
        image_hero: {
          url: '/src/assets/images/hero_modern_campus_1798253550511.jpg',
          alt: 'Modern glass and aluminum campus headquarters',
          title: 'Campus Overview',
          width: '1200',
          height: '800',
          loading: 'lazy',
        },
      },
      null,
      2,
    ),
    previewImage: '/src/assets/images/hero_modern_campus_1798253550511.jpg',
    isFeatured: true,
    status: 'published',
  },
  {
    categorySlug: 'hero-sections',
    name: 'Centered Hero with Actions',
    slug: 'centered-hero-with-actions',
    description:
      'Minimal centered hero banner with balanced display heading, supporting lead text, and dual action links for product or documentation sites.',
    htmlCode: `<section class="bg-white py-20 px-6">
    <div class="container mx-auto max-w-3xl text-center">
        <p class="paragraph-14-semibold text-inalum-blue-1">Design System Release</p>
        <h1 class="heading-44-bold text-primary-3 mt-3">
            Ship consistent interfaces with clean HTML and Tailwind CSS
        </h1>
        <p class="paragraph-16 text-slate-600 mt-5 max-w-2xl mx-auto">
            Copy production-ready sections directly into static HTML, Laravel Blade, or Statamic Antlers templates without extra build dependencies.
        </p>
        <div class="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
                href="#explore"
                class="w-full sm:w-auto inline-flex items-center justify-center rounded-lg bg-primary-3 px-6 py-3 paragraph-14-semibold text-white hover:bg-primary-4 transition-colors"
            >
                Browse Components
            </a>
            <a
                href="#docs"
                class="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-3 paragraph-14-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
                Read Documentation
            </a>
        </div>
    </div>
</section>`,
    previewMockData: null,
    previewImage: null,
    isFeatured: true,
    status: 'published',
  },
  {
    categorySlug: 'navigation',
    name: 'Minimal Top Navigation Bar',
    slug: 'minimal-top-navigation-bar',
    description:
      'Three-zone header featuring a single-line wordmark, clean navigation links, and a right-aligned primary action button.',
    htmlCode: `<header class="w-full border-b border-slate-200 bg-white">
    <div class="container mx-auto px-5 xl:px-0 h-16 flex items-center justify-between gap-8">
        <a href="#home" class="heading-18-bold text-primary-3 whitespace-nowrap shrink-0">
            Northwind UI
        </a>
        <nav class="hidden md:flex items-center gap-6 paragraph-14-medium text-slate-600">
            <a href="#sections" class="hover:text-primary-3 transition-colors whitespace-nowrap">Sections</a>
            <a href="#categories" class="hover:text-primary-3 transition-colors whitespace-nowrap">Categories</a>
            <a href="#templates" class="hover:text-primary-3 transition-colors whitespace-nowrap">Templates</a>
            <a href="#changelog" class="hover:text-primary-3 transition-colors whitespace-nowrap">Changelog</a>
        </nav>
        <div class="flex items-center gap-3 shrink-0">
            <a
                href="#start"
                class="inline-flex items-center rounded-lg bg-inalum-blue-1 px-4 py-2 paragraph-14-semibold text-white hover:bg-inalum-blue-2 transition-colors whitespace-nowrap"
            >
                Get Started
            </a>
        </div>
    </div>
</header>`,
    previewMockData: null,
    previewImage: null,
    isFeatured: false,
    status: 'published',
  },
  {
    categorySlug: 'e-commerce',
    name: 'Studio Product Showcase Card',
    slug: 'studio-product-showcase-card',
    description:
      'Clean e-commerce product card grid item with 4:3 photography, crisp product metadata, tabular pricing, and add-to-bag action.',
    htmlCode: `<div class="max-w-sm mx-auto bg-white border border-slate-200 rounded-xl overflow-hidden">
    <div class="aspect-[4/3] bg-slate-100 overflow-hidden">
        <img
            src="/src/assets/images/product_studio_headphones_1798253552225.jpg"
            alt="Matte slate wireless studio headphones"
            class="w-full h-full object-cover"
            loading="lazy"
        />
    </div>
    <div class="p-5">
        <p class="paragraph-14 text-slate-500">Audio Hardware · Matte Slate</p>
        <div class="mt-2 flex items-baseline justify-between gap-4">
            <h3 class="heading-18-semibold text-primary-3">Field Wireless Headphones</h3>
            <span class="heading-18-semibold text-slate-900 tabular-nums">$289</span>
        </div>
        <p class="paragraph-14 text-slate-600 mt-2">
            Closed-back acoustic tuning with 38-hour battery life and anodized aluminum hinges.
        </p>
        <div class="mt-5 flex items-center gap-3">
            <a
                href="#cart"
                class="flex-1 inline-flex items-center justify-center rounded-lg bg-primary-3 px-4 py-2.5 paragraph-14-semibold text-white hover:bg-primary-4 transition-colors"
            >
                Add to Bag
            </a>
            <a
                href="#details"
                class="inline-flex items-center justify-center rounded-lg border border-slate-200 px-4 py-2.5 paragraph-14-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
                Specs
            </a>
        </div>
    </div>
</div>`,
    previewMockData: null,
    previewImage: '/src/assets/images/product_studio_headphones_1798253552225.jpg',
    isFeatured: true,
    status: 'published',
  },
  {
    categorySlug: 'pricing',
    name: 'Three-Tier Pricing Grid',
    slug: 'three-tier-pricing-grid',
    description:
      'Responsive pricing comparison grid featuring clear audience labels, tabular billing values, structured feature lists, and focused visual emphasis.',
    htmlCode: `<section class="bg-slate-50 py-14 px-5">
    <div class="container mx-auto">
        <div class="max-w-xl mb-10">
            <h2 class="heading-32-semibold text-primary-3">Simple, predictable pricing</h2>
            <p class="paragraph-15 text-slate-600 mt-2">Start free with core HTML sections and upgrade when your team needs shared collections.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
                <p class="paragraph-14-semibold text-slate-600">For solo builders</p>
                <div class="mt-3 flex items-baseline gap-1">
                    <span class="heading-36-bold text-primary-3 tabular-nums">$0</span>
                    <span class="paragraph-14 text-slate-500">/ month</span>
                </div>
                <p class="paragraph-14 text-slate-600 mt-3">Full access to public HTML &amp; Tailwind CSS v4 sections.</p>
                <ul class="mt-6 space-y-2.5 paragraph-14 text-slate-700 flex-1">
                    <li>Unlimited copy-paste downloads</li>
                    <li>Desktop and mobile live previews</li>
                    <li>Antlers template examples</li>
                </ul>
                <a href="#free" class="mt-8 inline-flex justify-center rounded-lg border border-slate-300 px-4 py-2.5 paragraph-14-semibold text-primary-3 hover:bg-slate-50">
                    Start Free
                </a>
            </div>
            <div class="bg-white border border-inalum-blue-1 rounded-xl p-6 flex flex-col">
                <p class="paragraph-14-semibold text-inalum-blue-1">For product teams</p>
                <div class="mt-3 flex items-baseline gap-1">
                    <span class="heading-36-bold text-primary-3 tabular-nums">$29</span>
                    <span class="paragraph-14 text-slate-500">/ month</span>
                </div>
                <p class="paragraph-14 text-slate-600 mt-3">Shared internal component library with private categories and admin roles.</p>
                <ul class="mt-6 space-y-2.5 paragraph-14 text-slate-700 flex-1">
                    <li>Up to 15 team editors</li>
                    <li>Custom Statamic Antlers mock data</li>
                    <li>Draft &amp; review publishing workflow</li>
                </ul>
                <a href="#team" class="mt-8 inline-flex justify-center rounded-lg bg-inalum-blue-1 px-4 py-2.5 paragraph-14-semibold text-white hover:bg-inalum-blue-2">
                    Choose Team
                </a>
            </div>
            <div class="bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
                <p class="paragraph-14-semibold text-slate-600">For agencies</p>
                <div class="mt-3 flex items-baseline gap-1">
                    <span class="heading-36-bold text-primary-3 tabular-nums">$79</span>
                    <span class="paragraph-14 text-slate-500">/ month</span>
                </div>
                <p class="paragraph-14 text-slate-600 mt-3">Manage multiple client design systems from one PostgreSQL-backed catalog.</p>
                <ul class="mt-6 space-y-2.5 paragraph-14 text-slate-700 flex-1">
                    <li>Unlimited editors and projects</li>
                    <li>Dedicated audit activity logs</li>
                    <li>Priority architecture support</li>
                </ul>
                <a href="#agency" class="mt-8 inline-flex justify-center rounded-lg border border-slate-300 px-4 py-2.5 paragraph-14-semibold text-primary-3 hover:bg-slate-50">
                    Contact Sales
                </a>
            </div>
        </div>
    </div>
</section>`,
    previewMockData: null,
    previewImage: null,
    isFeatured: true,
    status: 'published',
  },
  {
    categorySlug: 'forms',
    name: 'Clean Contact Form',
    slug: 'clean-contact-form',
    description:
      'Accessible two-column inquiry form using semantic HTML labels, clean hairline borders, and balanced vertical spacing.',
    htmlCode: `<section class="bg-white py-14 px-5">
    <div class="container mx-auto max-w-2xl">
        <h2 class="heading-28-semibold text-primary-3">Get in touch</h2>
        <p class="paragraph-15 text-slate-600 mt-2">
            Have a question about custom components or enterprise licensing? Send our team a short note.
        </p>
        <form class="mt-8 space-y-5" action="#submit" method="post">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                    <label for="contact-name" class="block paragraph-14-semibold text-slate-800 mb-1.5">Full name</label>
                    <input
                        id="contact-name"
                        name="name"
                        type="text"
                        placeholder="Alex Pratama"
                        class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 paragraph-14 text-slate-900 placeholder:text-slate-400 focus:border-inalum-blue-1 focus:outline-none"
                    />
                </div>
                <div>
                    <label for="contact-email" class="block paragraph-14-semibold text-slate-800 mb-1.5">Work email</label>
                    <input
                        id="contact-email"
                        name="email"
                        type="email"
                        placeholder="alex@company.com"
                        class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 paragraph-14 text-slate-900 placeholder:text-slate-400 focus:border-inalum-blue-1 focus:outline-none"
                    />
                </div>
            </div>
            <div>
                <label for="contact-topic" class="block paragraph-14-semibold text-slate-800 mb-1.5">Topic</label>
                <input
                    id="contact-topic"
                    name="topic"
                    type="text"
                    placeholder="Component licensing or template migration"
                    class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 paragraph-14 text-slate-900 placeholder:text-slate-400 focus:border-inalum-blue-1 focus:outline-none"
                />
            </div>
            <div>
                <label for="contact-message" class="block paragraph-14-semibold text-slate-800 mb-1.5">Message</label>
                <textarea
                    id="contact-message"
                    name="message"
                    rows="4"
                    placeholder="Tell us a little about your project timeline..."
                    class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 paragraph-14 text-slate-900 placeholder:text-slate-400 focus:border-inalum-blue-1 focus:outline-none"
                ></textarea>
            </div>
            <div class="pt-1">
                <button
                    type="submit"
                    class="inline-flex items-center justify-center rounded-lg bg-primary-3 px-6 py-2.5 paragraph-14-semibold text-white hover:bg-primary-4 transition-colors"
                >
                    Send Message
                </button>
            </div>
        </form>
    </div>
</section>`,
    previewMockData: null,
    previewImage: null,
    isFeatured: false,
    status: 'published',
  },
  {
    categorySlug: 'cards',
    name: 'Editorial Article Grid (Antlers)',
    slug: 'editorial-article-grid-antlers',
    description:
      'Responsive three-column article index powered by a Statamic Antlers collection loop. Stores exact template tags without alteration.',
    htmlCode: `<section class="container mx-auto px-5 xl:px-0 py-14">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
            <h2 class="heading-28-semibold text-primary-3">Latest Engineering Notes</h2>
            <p class="paragraph-14 text-slate-600 mt-1">Updates on design tokens, performance, and Statamic workflows.</p>
        </div>
        <a href="/articles" class="paragraph-14-semibold text-inalum-blue-1 hover:text-inalum-blue-2 whitespace-nowrap">
            View all articles
        </a>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        {{ collection:articles }}
        <article class="flex flex-col border border-slate-200 rounded-xl p-5 bg-white">
            <p class="paragraph-14 text-slate-500">{{ date }}</p>
            <h3 class="heading-18-semibold text-primary-3 mt-2">
                <a href="{{ url }}" class="hover:text-inalum-blue-1 transition-colors">{{ title }}</a>
            </h3>
            <p class="paragraph-14 text-slate-600 mt-2 flex-1">{{ excerpt }}</p>
            <a href="{{ url }}" class="mt-5 paragraph-14-semibold text-inalum-blue-1 hover:text-inalum-blue-2">
                Read article
            </a>
        </article>
        {{ /collection:articles }}
    </div>
</section>`,
    previewMockData: null,
    previewImage: null,
    isFeatured: false,
    status: 'published',
  },
  {
    categorySlug: 'features',
    name: 'Split Feature Highlight',
    slug: 'split-feature-highlight',
    description:
      'Balanced two-column editorial feature showcase pairing a concise developer value proposition with clean workspace photography.',
    htmlCode: `<section class="bg-white py-14 px-5 xl:px-0">
    <div class="container mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
            <p class="paragraph-14-semibold text-inalum-blue-1">Workflow Architecture</p>
            <h2 class="heading-32-semibold text-primary-3 mt-2">
                Keep design tokens and HTML partials in one maintainable source
            </h2>
            <p class="paragraph-15 text-slate-600 mt-4">
                Every snippet relies on standard HTML and Tailwind CSS utility classes defined in your project stylesheet, avoiding brittle framework lock-in across client builds.
            </p>
            <dl class="mt-8 grid grid-cols-2 gap-6 pt-6 border-t border-slate-200">
                <div>
                    <dt class="paragraph-14 text-slate-500">Runtime JS overhead</dt>
                    <dd class="heading-24-semibold text-primary-3 mt-1 tabular-nums">0 KB</dd>
                </div>
                <div>
                    <dt class="paragraph-14 text-slate-500">Template compatibility</dt>
                    <dd class="heading-24-semibold text-primary-3 mt-1">HTML &amp; Antlers</dd>
                </div>
            </dl>
        </div>
        <div class="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            <img
                src="/src/assets/images/feature_design_workspace_1798253553658.jpg"
                alt="Minimalist developer workspace with laptop and mechanical keyboard"
                class="w-full h-72 lg:h-96 object-cover"
                loading="lazy"
            />
        </div>
    </div>
</section>`,
    previewMockData: null,
    previewImage: '/src/assets/images/feature_design_workspace_1798253553658.jpg',
    isFeatured: false,
    status: 'published',
  },
  {
    categorySlug: 'footers',
    name: 'Multi-Column Developer Footer',
    slug: 'multi-column-developer-footer',
    description:
      'Clean three-column footer structure with product overview, organized navigation links, and quiet copyright bar.',
    htmlCode: `<footer class="bg-slate-50 border-t border-slate-200">
    <div class="container mx-auto px-5 xl:px-0 py-12">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div class="md:col-span-2">
                <a href="#home" class="heading-18-bold text-primary-3">Usable Section</a>
                <p class="paragraph-14 text-slate-600 mt-3 max-w-md">
                    A curated library of copy-ready HTML, Tailwind CSS v4, and Statamic Antlers sections built for speed and long-term maintainability.
                </p>
            </div>
            <div>
                <h3 class="heading-12-semibold text-slate-900">Library</h3>
                <ul class="mt-3 space-y-2 paragraph-14 text-slate-600">
                    <li><a href="#hero" class="hover:text-primary-3">Hero Sections</a></li>
                    <li><a href="#navigation" class="hover:text-primary-3">Navigation</a></li>
                    <li><a href="#forms" class="hover:text-primary-3">Forms</a></li>
                    <li><a href="#pricing" class="hover:text-primary-3">Pricing</a></li>
                </ul>
            </div>
            <div>
                <h3 class="heading-12-semibold text-slate-900">Resources</h3>
                <ul class="mt-3 space-y-2 paragraph-14 text-slate-600">
                    <li><a href="#antlers" class="hover:text-primary-3">Antlers Guide</a></li>
                    <li><a href="#tokens" class="hover:text-primary-3">CSS Tokens</a></li>
                    <li><a href="#admin" class="hover:text-primary-3">Admin Panel</a></li>
                </ul>
            </div>
        </div>
        <div class="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 paragraph-14 text-slate-500">
            <p>© 2026 Usable Section. All rights reserved.</p>
            <p>Built with Tailwind CSS v4</p>
        </div>
    </div>
</footer>`,
    previewMockData: null,
    previewImage: null,
    isFeatured: false,
    status: 'published',
  },
];
