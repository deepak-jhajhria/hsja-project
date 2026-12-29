# HSJA UI Update — Phase 9: Branch, Staff and Teacher portal workflows

## Scope
Bring the remaining day-to-day branch, staff, teacher and student verification workflows onto the shared HSJA form design system. Keep the existing route and API behavior intact.

## Changes
- Standardised the shared portal ActionForm with the reusable Button and Alert components, consistent busy states, and success/error feedback.
- Migrated Branch → Student Registration and Branch Operations notice forms to shared FormField, Input, Textarea and dynamic SelectField controls.
- Improved branch operations status summaries, notice cards and mobile-first layout.
- Migrated Staff → Tasks and Staff → Enquiries update forms to shared controls and responsive cards.
- Migrated Teacher → Written Assessments publish, archive and grading forms to shared controls, clearer grouping and mobile-first cards.
- Migrated Teacher quiz authoring and Student quiz-taking to shared controls, with clearer question grouping, answer selection, submission feedback and disabled states.
- Migrated Student Identity Verification to shared controls and a responsive result card.
- Attendance and QR check-in already used the shared controls and were retained.

## Safety boundaries
- No database schema or migration changes.
- No API endpoints, HTTP methods, request field names, response contracts or business rules intentionally changed.
- No authentication, authorization, branch scope, teacher assignment or student ownership checks changed.
- Existing one-attempt quiz submission, immutable published quiz answer keys, immutable written assessment grades, consent acknowledgement, and task/enquiry assignment restrictions remain in place.
- Hidden form fields, request IDs and confirmation requirements are retained.

## Verification
Run:
- `npx tsc --noEmit --incremental false`
- `npm run lint`
- `npm run test:design-system`
- `npm run test:recruitment`
- `npm run test:v15-regression`
- `npm run build`

Browser QA:
- Branch registration with long batch labels, phone validation and consent selection.
- Branch notice create/archive and teacher assignment selection.
- Staff task status transitions and assigned enquiry follow-up.
- Teacher written assessment publish/archive/grade flows.
- Quiz authoring with multiple questions, changing correct options, and student one-attempt submission.
- Student identity lookup, QR check-in, attendance form, keyboard-only operation, and layouts at 320, 375, 430, 768, 1024, 1366 and 1920 px.

No production merge or deployment is implied by this phase commit.
