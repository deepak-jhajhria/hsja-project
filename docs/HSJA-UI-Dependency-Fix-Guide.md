# HSJA UI dependency compatibility fix

The errors in the first UI setup came from incompatible major versions:
- The calendar component imports the FullCalendar v6 plugin API, but npm installed FullCalendar v7.
- The data table uses the TanStack Table v8 API, but npm installed v9.
- PapaParse's TypeScript declaration package was missing.

## Recommended fix

From the HSJA project root in Git Bash, run:

```bash
npm run fix:ui-deps
```

This installs compatible pinned versions:
- `@tanstack/react-table@8.21.3`
- `@fullcalendar/core@6.1.19`
- `@fullcalendar/react@6.1.19`
- `@fullcalendar/daygrid@6.1.19`
- `@fullcalendar/timegrid@6.1.19`
- `@fullcalendar/interaction@6.1.19`
- `@types/papaparse@5.3.16` (dev dependency)

Or install the full UI stack from scratch/update:

```bash
npm run setup:ui
```

The setup script now installs the remaining libraries and then applies the compatible pinned versions above.

## Verify

```bash
npx prisma generate
npx tsc --noEmit --incremental false
npm run lint
npm run test:recruitment
npm run test:v15-regression
npm run build
```

## Important

- Do not downgrade React or Next.js.
- Do not run `npm update` on FullCalendar or TanStack Table without reviewing the corresponding component API changes.
- Keep `package-lock.json` committed after the install script completes.
- This fix does not alter database, authentication, API routes, or business logic.
