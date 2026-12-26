# Usable Section

**Usable Section — Build better websites, one section at a time.**

Usable Section is a collection of reusable website sections built with HTML and Tailwind CSS. It helps developers discover, preview, inspect, and copy ready-to-use website sections for their projects.

## Overview

Usable Section provides a centralized library of website sections that developers can browse and reuse. Each section includes a live preview and its original HTML source code, making it easier to understand and integrate into other projects.

The platform also provides an admin panel for managing categories and sections.

## Features

### Public Website

- Browse available website sections.
- Explore sections by category.
- View section details and descriptions.
- Preview sections directly on the website.
- Inspect the original HTML source code.
- Copy source code for use in other projects.
- Responsive interface for desktop and mobile devices.

### Admin Panel

- Secure admin authentication.
- Dashboard for managing website content.
- Create, edit, and delete categories.
- Create, edit, and delete website sections.
- Manage section names, slugs, descriptions, and categories.
- Add and update HTML source code.
- Upload optional preview images.
- Manage publication status.

## Technology

The technology stack is selected based on the project's requirements and implementation needs.

The project uses:

- **HTML** for website section source code.
- **Tailwind CSS v4** for styling.
- A suitable application framework and database selected during development.

The architecture should remain maintainable, efficient, and easy to extend.

## Website Structure

### Public Routes

| Route | Description |
|---|---|
| `/` | Homepage displaying available sections |
| `/categories` | Browse all categories |
| `/categories/{slug}` | View sections within a category |
| `/sections/{slug}` | View section details, preview, and source code |

### Admin Routes

| Route | Description |
|---|---|
| `/admin-panel` | Admin dashboard |
| `/admin-panel/login` | Admin authentication |
| `/admin-panel/categories` | Category management |
| `/admin-panel/sections` | Section management |

## Content Structure

### Categories

Each category contains:

- Name
- Slug
- Description
- Created date
- Updated date

Categories are dynamically managed through the admin panel rather than hardcoded into the application.

Examples of categories:

- Hero Sections
- Navigation
- Headers
- Footers
- Cards
- Forms
- Authentication
- Testimonials
- Pricing
- Features
- E-commerce
- Dashboard
- Marketing

### Sections

Each section contains:

- Name
- Slug
- Description
- Category
- HTML source code
- Optional preview image
- Publication status
- Created date
- Updated date

## Source Code Management

Usable Section stores the original HTML source code of each website section.

The source code must remain intact, including:

- HTML structure and attributes.
- Tailwind CSS classes.
- Custom attributes.
- Template syntax.
- Dynamic variables and expressions.
- Loops and conditional statements.

For example, Statamic Antlers syntax such as `{{ title }}`, `{{ if ... }}`, and `{{ /if }}` must be preserved exactly as provided.

The platform must not automatically convert source code into JSX, TSX, or another framework-specific format.

## Preview System

Each section should provide a preview so visitors can see how it looks before copying the source code.

Static HTML sections can be rendered inside an isolated iframe.

For sections containing server-side template syntax, such as Statamic Antlers, the preview system may use sample data or placeholder values. If a template cannot be rendered directly, the interface should clearly explain the limitation.

The original source code must always remain available independently of the preview.

## Design Guidelines

The interface should follow these principles:

- Clean and minimalist design.
- Consistent spacing and typography.
- Responsive layouts.
- Clear navigation and content hierarchy.
- Easy-to-use code viewer.
- Readable code formatting.
- Fast and lightweight interactions.

The design should prioritize usability and accessibility rather than unnecessary visual effects.

## Development Setup

Clone the repository:

```bash
git clone <repository-url>
cd <project-directory>
```

Install dependencies using the package manager required by the selected technology stack.

```bash
<install-command>
```

Configure the environment variables according to the project's requirements.

Start the development server:

```bash
<development-command>
```

The exact commands depend on the framework and tooling selected for the project.

## VS Code Configuration

The project may include VS Code recommendations and settings to improve the development experience.

Recommended extensions include:

- PHP Intelephense
- Laravel Blade
- Tailwind CSS IntelliSense
- EditorConfig
- Prettier

Extensions should be adjusted according to the actual technology stack.

## Security

The admin panel should implement appropriate security measures, including:

- Authentication and authorization.
- Password hashing.
- Input validation.
- Protection against common web vulnerabilities.
- Secure session management.
- Access restrictions for administrative features.

Public visitors should only be able to access published sections.

## Project Goals

Usable Section aims to make website development more efficient by providing reusable, accessible, and easy-to-integrate website sections.

The project focuses on:

- Reusability.
- Simplicity.
- Developer experience.
- Maintainability.
- Consistent UI components.

## License

License information will be added when the project's licensing terms have been determined.
