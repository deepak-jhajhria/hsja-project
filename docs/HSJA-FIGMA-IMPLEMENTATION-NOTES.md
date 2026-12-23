# HSJA Figma-inspired website update

## Included in this update

- Reworked the public homepage into the 16-section HSJA organisation-first structure.
- Applied the HSJA forest-green, warm-gold, soft-white and light-green visual system.
- Updated the public website header, responsive navigation and footer.
- Added central configuration files under `src/config/` for site identity/navigation, theme tokens, typography, layout and responsive breakpoints.
- Added public routes for Career Awareness, Mission & Vision, Initiatives, Join HSJA, FAQs and Education.
- Updated public website page colour usage to the new palette while leaving student/admin portal layouts and APIs intact.
- Added an admission enquiry form that uses the existing `/api/contact` endpoint and ContactMessage database flow.
- Kept the three proposed beginner-level course areas: Basic Computer, Office Productivity and Digital Literacy.
- Preserved existing Prisma schema, migrations, authentication, admin modules, student modules and API routes.

## Important implementation notes

- The Figma Make source is a Vite/React prototype. Its local image paths (`/images/community-learning.png` and `/images/digital-learning.png`) were not present in the uploaded Next.js project. The homepage therefore currently uses clearly illustrative remote photographs in those visual slots; these should be replaced with the exact approved Figma assets when they are available as downloadable files.
- The Figma Make enquiry/admin preview stores entries only in browser memory. It was not copied as a real admin feature. The website instead uses the existing server-backed contact API for enquiry submissions.
- The existing course catalogue remains database-driven so active courses managed in the HSJA admin portal continue to control the public course listing. The proposed three course outlines are also represented on the Education page.
- No database schema or migration changes were made.
- No environment file, database URL, credential or API secret is included.

## Verification status

A full `npm ci` could not complete in this execution environment because package registry access timed out; the offline retry also failed because the required packages were not cached. Consequently, a production `next build` and browser-level visual comparison could not be run here. Run `npm ci`, `npx prisma generate`, `npm run lint` and `npm run build` in the project environment before deployment. Review any reported lint issues against the pre-existing project baseline.
