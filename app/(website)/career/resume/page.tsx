
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ResumeUpload } from "@/components/website/resume-upload";
import { recruitmentOpen } from "@/lib/application-workflow";

export const metadata = {
  title: "Private resume submission",
  robots: {
    index: false,
    follow: false,
  },
};

async function ResumePageContent() {
  // Evaluate current time only during an actual request.
  await connection();

  const enabled =
    recruitmentOpen() &&
    process.env.HSJA_RESUME_UPLOADS_ENABLED === "true";

  return (
    <main className="hsja-container hsja-section space-y-4">
      <h1 className="hsja-heading">
        Submit your resume
      </h1>

      <p>
        Submit or replace a resume while a job application remains
        pending. You need its private tracking code. Resumes are not public.
      </p>

      {enabled ? (
        <ResumeUpload />
      ) : (
        <p>
          Resume submissions are not currently enabled.
          Contact HSJA if required.
        </p>
      )}

      <Link className="underline" href="/application-status">
        Track your application
      </Link>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="hsja-container hsja-section">
          <p>Loading resume submission...</p>
        </main>
      }
    >
      <ResumePageContent />
    </Suspense>
  );
}
