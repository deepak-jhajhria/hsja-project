
import Link from "next/link";
import {
  GraduationCap,
  ClipboardList,
  FileText,
  ArrowRight,
  Info,
} from "lucide-react";

export default function AdmissionPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-16 md:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-800">
            <GraduationCap size={34} />
          </div>

          <h1 className="text-4xl font-bold text-gray-900">
            Admission Enquiry
          </h1>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-600">
            Take the first step towards learning with HSJA HINDWAN
            SEVA JYOTI ASSOCIATION. Explore our computer training
            programme and admission process.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <section className="rounded-xl border bg-white p-7 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <ClipboardList className="text-blue-800" size={27} />
              <h2 className="text-xl font-bold text-gray-900">
                Admission Process
              </h2>
            </div>

            <ol className="space-y-5">
              {[
                "Explore the available training programme.",
                "Contact the organisation for course details.",
                "Submit your admission enquiry.",
                "Complete the admission formalities after confirmation.",
              ].map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-900">
                    {index + 1}
                  </span>
                  <p className="pt-1 text-sm leading-6 text-gray-600">
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-xl border bg-white p-7 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <FileText className="text-blue-800" size={27} />
              <h2 className="text-xl font-bold text-gray-900">
                Current Programme
              </h2>
            </div>

            <h3 className="text-lg font-semibold text-gray-900">
              Computer Training
            </h3>

            <p className="mt-3 text-sm leading-7 text-gray-600">
              HSJA is currently developing its computer training
              initiative to provide practical computer education
              and skill development opportunities.
            </p>

            <Link
              href="/courses"
              className="mt-6 inline-flex items-center gap-2 font-semibold text-blue-800 hover:text-blue-950"
            >
              View Course Information
              <ArrowRight size={18} />
            </Link>
          </section>
        </div>

        <section className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-6">
          <div className="flex items-start gap-3">
            <Info className="mt-1 shrink-0 text-blue-800" size={22} />
            <div>
              <h2 className="font-semibold text-blue-950">
                Important Information
              </h2>
              <p className="mt-2 text-sm leading-7 text-blue-900">
                Admission applications and online registration
                will be enabled after the admission process is
                officially opened. Please contact the organisation
                for current programme availability.
              </p>
            </div>
          </div>
        </section>

        <div className="mt-8 text-center">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-6 py-3 font-semibold text-white transition hover:bg-blue-800"
          >
            Contact Us
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </main>
  );
}
