---
name: wordpress-migration
description: Rebuilds a WordPress site as a standalone Next.js/TypeScript application on the mandatory stack — analyzing the existing site, moving content to Supabase and media to Backblaze B2, reimplementing functionality without plugins, preserving SEO and URLs, then validating and cutting over DNS. Use when asked to migrate, replatform, rebuild, or move a WordPress site off WordPress.
---

# WordPress Migration

## Objective

Rebuild a WordPress website as a standalone application using:

- Next.js
- TypeScript
- Supabase
- Backblaze B2
- Railway
- Cloudflare

## Core rule

Do not migrate WordPress itself.

Rebuild the application.

## Phase 1 — Analyze

Inspect:

- homepage
- internal pages
- navigation
- footer
- responsive layouts
- typography
- colors
- spacing
- forms
- interactive components
- SEO
- URLs
- media
- plugins
- content
- functionality

## Phase 2 — Design

If Figma exists:

Figma overrides the existing visual design.

If Figma does not exist:

reproduce the existing frontend as accurately as practical.

## Phase 3 — Content

Move structured content into Supabase.

## Phase 4 — Media

Move images and other supported media into Backblaze B2.

Store metadata in Supabase.

The bucket, its key, and the `img.[domain]` hostname are provisioned by the
`image-storage` skill — this phase supplies the files, not the storage. Keep the original
filenames unless there is a reason not to: the object key becomes the public URL, and a
stable filename is what makes a 1:1 redirect from the old `/wp-content/uploads/...` path
possible in Phase 6.

## Phase 5 — Rebuild

Reimplement the frontend in Next.js.

Reimplement required functionality using the standard stack.

Do not retain WordPress plugins.

## Phase 6 — SEO

Preserve:

- URLs
- titles
- descriptions
- canonical URLs
- metadata
- structured data where appropriate

Create redirects where URLs change.

## Phase 7 — Validation

Compare:

- pages
- content
- images
- navigation
- responsive behavior
- forms
- SEO
- functionality

## Phase 8 — Deployment

Deploy to a temporary/staging domain first when appropriate.

Only perform production DNS cutover after successful validation.
