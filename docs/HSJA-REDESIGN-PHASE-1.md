# HSJA Redesign — Phase 1: Foundation & Component System

## Goal
Complete the reusable UI foundation before beginning the new 43-phase functional development roadmap. The five redesign phases are a separate prerequisite programme; the 43 functional phases start only after all five redesign phases pass their acceptance checks.

## Repository baseline audit
- Existing application routes are organized under Admin, Branch, Student, Teacher, Staff, and Public Website route groups.
- The current design system already uses Next.js 16, React 19, Tailwind CSS 4, shadcn CLI with the Base UI `base-lyra` style, and global HSJA design tokens.
- Existing direct dependencies already cover TanStack Table/Virtual/Query, Recharts, Zustand, React Hook Form, Zod, FullCalendar, date-fns, dnd-kit, React Dropzone, React Easy Crop, PDF.js, pdf-lib, React PDF Renderer, ExcelJS, PapaParse, Tiptap, Motion, next-themes, Sonner, cmdk, and next-intl.
- Existing reusable components include PageHeader, StatCard, DataTable, EmptyState, StatusBadge, DatePicker, CalendarView, FileUploader, ImageCropper, RichTextEditor, SortableList, CommandMenu, FadeIn, and shared providers.
- Existing portal layouts exist for Admin, Branch, Student, Teacher, Staff, and the public website.
- ReUI is a shadcn-compatible source registry, not an npm package. The official registry namespace is configured as `@reui` using the project's Base UI-compatible `base-lyra` style.

## Phase 1 workstreams

### 1. Design tokens and foundations
- Audit and normalize semantic colour, typography, radius, spacing, elevation, focus, and responsive tokens.
- Preserve the public HSJA forest/gold brand and the Admin workspace theme while using shared semantic tokens.
- Standardize breakpoints, page containers, section spacing, motion preferences, and focus-visible behavior.
- Define light/dark theme expectations and Hindi/English typography.

### 2. Library governance and integration
- Use shadcn/ui + Base UI as the core primitive system.
- Use ReUI registry components for advanced patterns and composed examples; install source through the shadcn CLI, not npm.
- Use Tailwind CSS 4 for styling, Lucide React for the agreed icon system, and Motion for purposeful transitions.
- Use TanStack Query for server state, Zustand for cross-page client UI state, and TanStack Table/Virtual for data-heavy interfaces.
- Use React Hook Form + Zod + resolvers for validated forms.
- Use FullCalendar/React Day Picker/date-fns for scheduling and date selection.
- Use dnd-kit for sortable interactions.
- Use Tiptap for rich text, Dropzone/Easy Crop for uploads, PDF.js/pdf-lib/React PDF for documents, and ExcelJS/PapaParse for exports.
- Use next-intl for locale handling and next-themes/Sonner/cmdk for shared UX.
- Prefer Embla for lightweight carousels and Swiper only where advanced touch/slide behavior is required; do not duplicate both for the same interaction.

### 3. Shared component audit and standardization
Audit and consolidate existing implementations before creating new ones:
- Actions: Button, IconButton, ButtonGroup, LinkButton.
- Inputs: Input, Textarea, Select, Combobox, MultiSelect, Checkbox, RadioGroup, Switch, Slider, PasswordField, OTP, DatePicker, TimePicker, SearchInput.
- Forms: FormField, FormSection, FormError, ValidationSummary, Stepper, RepeatableFields, DependentSelect, AsyncSelect, DraftActions.
- Navigation: Sidebar, MobileNav, Topbar, Breadcrumb, PageHeader, Tabs, Accordion, DropdownMenu, ContextMenu, CommandMenu.
- Overlays: Dialog, AlertDialog, Drawer, Sheet, Popover, Tooltip.
- Feedback: Toast, StatusBadge, Alert, Skeleton, EmptyState, ErrorState, Progress, Confirmation.
- Data: DataTable, VirtualDataTable, TableToolbar, ColumnVisibility, FilterBar, Pagination, ExportActions.
- Display: StatCard, SummaryCard, ProfileCard, InfoCard, ActivityTimeline, Avatar, ChartCard.
- Advanced: CalendarView, FileUploader, ImageCropper, RichTextEditor, SortableList, PDFViewer, PrintLayout, QRDisplay, Chart wrappers.
- Providers/hooks: AppProviders, QueryProvider, ThemeProvider, Toast host, UI store, form helpers, date utilities.

### 4. Quality tooling
- Add an explicit setup script for Playwright, Vitest, Testing Library, MSW, axe-core, @axe-core/playwright, and eslint-plugin-jsx-a11y.
- Configure and validate each tool with appropriate test scripts and fixtures.
- Do not claim tools are integrated until package-lock is refreshed and tests are run in a local/CI environment.

## Current commits in this phase
- Configure the official ReUI registry in `components.json`.
- Add `npm run test:phase1` source-inventory smoke test.
- Add repeatable setup scripts for the ReUI registry component and the missing testing/accessibility toolchain.

## Commands
```bash
npm run test:phase1
bash scripts/install-phase1-quality-libraries.sh
npx playwright install chromium
bash scripts/install-reui-foundation.sh
npx tsc --noEmit --incremental false
npm run lint
npm run test:design-system
npm run build
```

## Safety and acceptance
- No database schema, migration, API contract, payment logic, authentication, authorization, or production data changes in Phase 1 foundation work.
- Preserve current shadcn Base UI style; do not add Radix as a second primitive foundation.
- ReUI components are copied into the repository and must be reviewed, token-aligned, accessible, and tested before broad reuse.
- Avoid duplicate libraries and duplicate components.
- Phase 1 is complete only after library setup, component inventory, design tokens, responsive primitives, typecheck, lint, build, and documented browser QA pass.
- This documentation and source smoke test do not claim the entire Phase 1 is complete.


## Additional shared primitives added during implementation
- `FormField`: consistent labels, required indicators, hints and validation messages.
- `SectionCard`: responsive section container with optional actions.
- `LoadingState` and `ErrorState`: reusable async states.
- `TableToolbar`: responsive search/filter/action row.
- `ResponsiveTableFrame`: keyboard-scrollable overflow frame for wide tables.
- `VisuallyHidden`: accessible visually hidden text.
- `components/shared/index.ts`: central exports for shared components.

## ReUI source installation
The official ReUI docs confirm that ReUI is a shadcn registry, not an npm dependency. The `@reui` registry uses `https://reui.io/r/{style}/{name}.json`; this project uses the Base UI-compatible `base-lyra` style. The initial free registry component is installed with `npx shadcn@latest add @reui/c-alert-1`. ReUI components are copied into the repo and must be reviewed and tested before being adopted as shared standards.

## Additional carousel support
The shared UI library setup script includes both `embla-carousel-react` and `swiper`; use Embla for lightweight carousels and Swiper only for advanced slide/touch interactions. Do not use both for the same carousel.
