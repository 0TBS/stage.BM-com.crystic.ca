---
name: security
description: Pre-deployment security review across the mandatory stack — secrets and environment separation, Supabase RLS/auth/service-role exposure, Backblaze B2 upload and object access, application authentication, authorization, input and file validation, and deployment/Cloudflare configuration. Use before any deployment, before going to production, or when auditing an application for security issues.
---

# Security

Before deployment inspect:

## Secrets

Ensure:

- no secrets in Git
- no secrets in client bundles
- no service-role keys in browser code
- environment variables are correctly separated

## Supabase

Check:

- RLS
- authentication
- authorization
- service-role usage
- exposed tables
- exposed functions

## Backblaze

Check:

- upload authorization
- object access
- private/public behavior
- unauthorized downloads

## Application

Check:

- authentication boundaries
- authorization
- input validation
- file validation
- API authorization
- common injection risks

## Deployment

Check:

- HTTPS
- environment configuration
- production settings
- Cloudflare configuration
