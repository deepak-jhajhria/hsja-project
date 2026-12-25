import {staticPageMetadata} from "@/lib/brand-metadata";
import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";

import Link from "next/link";
import { ContactForm } from "@/components/website/contact-form";
import {
  GraduationCap,
  ClipboardList,
  FileText,
  ArrowRight,
  Info,
} from "lucide-react";

function AdmissionPageOriginal() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-16 md:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary text-primary">
            <GraduationCap size={34} />
          </div>

          <h1 className="text-4xl font-bold text-gray-900">
            Admission Enquiry
          </h1>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-600">
            Take the first step towards learning with HSJA HINDWAN
            SEWA JYOTI ASSOCIATION. Explore our computer training
            programme and admission process.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <section className="rounded-xl border bg-white p-7 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <ClipboardList className="text-primary" size={27} />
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
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-primary">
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
              <FileText className="text-primary" size={27} />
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
              className="mt-6 inline-flex items-center gap-2 font-semibold text-primary hover:text-primary"
            >
              View Course Information
              <ArrowRight size={18} />
            </Link>
          </section>
        </div>

        <section className="mt-8 rounded-xl border border-[#D8E2DA] bg-secondary p-6">
          <div className="flex items-start gap-3">
            <Info className="mt-1 shrink-0 text-primary" size={22} />
            <div>
              <h2 className="font-semibold text-primary">
                Important Information
              </h2>
              <p className="mt-2 text-sm leading-7 text-primary">
                Check online application availability below. The organisation will confirm the programme, eligibility and fees before enrolment.
              </p>
            </div>
          </div>
        </section>


        <section className="mt-10 rounded-2xl border border-border bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,.05)] sm:p-8">
          <h2 className="text-2xl font-bold text-primary">Send an Admission Enquiry</h2><div className="my-4 flex flex-wrap gap-3"><Link href="/admission/apply" className="hsja-button hsja-button-outline">Check online applications</Link><Link href="/application-status" className="hsja-button hsja-button-outline">Track application</Link></div>
          <p className="mt-2 mb-6 text-sm leading-7 text-[#65736D]">Share your details and interest. HSJA will receive your enquiry through the website contact system. This form does not confirm admission or course availability.</p>
          <ContactForm initialSubject="Admission Enquiry" />
        </section>

        <div className="mt-8 text-center">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-white transition hover:bg-[#205646]"
          >
            Contact Us
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function AdmissionPage(){return <><AdmissionPageOriginal/><Suspense fallback={null}><ManagedSections page="admission"/></Suspense></>}

export const metadata=staticPageMetadata("/admission");
