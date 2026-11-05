# Security Policy & Guidelines

## Authentication & Session Architecture
1. **Cookie Security:**
   - Production session cookies must use `httpOnly: true`, `secure: true`, and `sameSite: "lax"`.
   - Domain is scoped to `.openlabs.org.in` in production for seamless SSO.
2. **No Direct Database Access:**
   - The immersive frontend client must never connect directly to MongoDB.
   - All persistence must pass through authenticated backend API endpoints.
3. **Environment Hygiene:**
   - Secrets (`JWT_SECRET`, API tokens) must never be committed to Git.
   - Only `.env.example` with non-sensitive placeholder values is tracked in version control.
4. **Input Validation:**
   - All server routes and state mutations must validate payloads using Zod schemas.

