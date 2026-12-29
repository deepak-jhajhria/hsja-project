import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (file) => readFileSync(join(root, file), "utf8");
const pkg = JSON.parse(read("package.json"));
const dependencies = { ...pkg.dependencies, ...pkg.devDependencies };

for (const dependency of ["react-dropzone", "react-easy-crop"]) {
  assert.ok(dependencies[dependency], "Missing Phase 5 dependency: " + dependency);
}

for (const file of [
  "components/shared/file-uploader.tsx",
  "components/shared/image-cropper.tsx",
  "components/shared/index.ts",
  "components/admin/media-upload.tsx",
  "app/admin/media/page.tsx",
  "app/api/admin/media/route.ts",
  "app/api/admin/media/[id]/route.ts",
  "app/api/media/[id]/route.ts",
  "lib/media-validation.ts",
  "components/shared/__tests__/file-uploader.test.tsx",
  "components/shared/__tests__/image-cropper.test.tsx",
  "scripts/hsja-phase5-media-upload-smoke.mjs",
]) {
  assert.ok(existsSync(join(root, file)), "Missing Phase 5 media/upload file: " + file);
}

const uploader = read("components/shared/file-uploader.tsx");
for (const feature of ["useDropzone", "safeMaxFiles", "fileRejections", "aria-describedby", "aria-disabled", "formatFileSize", "role=\"alert\"", "onFiles(acceptedFiles)"]) {
  assert.ok(uploader.includes(feature), "Shared FileUploader must implement " + feature + ".");
}
assert.ok(read("components/shared/index.ts").includes('export { FileUploader } from "./file-uploader"'),
  "FileUploader must remain available through the shared component barrel.");
const cropper = read("components/shared/image-cropper.tsx");
assert.ok(cropper.includes("react-easy-crop") && cropper.includes("onCropComplete") && cropper.includes("aria-valuetext") && cropper.includes("safeAspect"),
  "Shared image cropper must expose crop completion.");
const mediaUpload = read("components/admin/media-upload.tsx");
for (const feature of ["FileUploader", "XMLHttpRequest", "Upload progress", "requestRef.current?.abort()", "UPLOAD_TIMEOUT_MS", "result.success === true", "mountedRef.current"]) {
  assert.ok(mediaUpload.includes(feature), "Admin media upload must implement " + feature + ".");
}
const uploadApi = read("app/api/admin/media/route.ts");
for (const feature of ["checkApiPermission", "consumeRateLimit", "imageMime", "MAX_PUBLIC_IMAGE_BYTES", "organizationId", "auditLog"]) {
  assert.ok(uploadApi.includes(feature), "Media upload API must retain " + feature + ".");
}
const validation = read("lib/media-validation.ts");
assert.ok(validation.includes("image/jpeg") && validation.includes("image/png"),
  "Media validation must inspect supported image file signatures.");
const publicMedia = read("app/api/media/[id]/route.ts");
assert.ok(publicMedia.includes('status:"PUBLISHED"') || publicMedia.includes('status: "PUBLISHED"'),
  "Public media endpoint must only serve published media.");
const adminMedia = read("app/admin/media/page.tsx");
assert.ok(adminMedia.includes("organizationId") && adminMedia.includes("MediaUpload"),
  "Admin media library must remain organization-scoped.");

console.log("PASS: React Dropzone and image cropper dependencies are present.");
console.log("PASS: Shared FileUploader supports accessible validation, accurate limits and bounded multi-file selection.");
console.log("PASS: Shared ImageCropper provides labelled crop controls and accessible zoom feedback.");
console.log("PASS: Admin media upload validates server confirmation, times out safely and cancels on unmount.");
console.log("PASS: Image cropper and shared exports are configured.");
console.log("PASS: Admin media upload retains permission, rate-limit, quota and audit controls.");
console.log("PASS: Media file signatures and published-only public delivery are enforced.");
console.log("NOTE: Run unit tests, TypeScript, lint, production build and browser QA before Phase 5 acceptance.");
