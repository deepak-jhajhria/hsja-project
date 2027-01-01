"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera, Download, Plus, RefreshCw, Trash2 } from "lucide-react";
import { eligibleDobRange, isAgeEligible } from "@/lib/recruitment-age.js";
import { Alert, Button, Checkbox, Input, SelectField, Textarea } from "@/components/ui";
import { RecruitmentEmailVerification } from "@/components/website/recruitment-email-verification";
import { DatePicker } from "@/components/shared/date-picker";

const levels = ["Class 8", "Class 10", "Class 12", "Diploma / ITI", "Graduation", "Postgraduation", "Other"];
const MAX_UPLOAD_BYTES = 100 * 1024;
const DOCUMENT_TYPES = ["application/pdf", "image/jpeg", "image/png"];

type Target = { id: string; label: string };
type Education = {
  level: string;
  institution: string;
  board: string;
  year: string;
  result: string;
  certificateNumber: string;
  rollNumber: string;
  issueDate: string;
};
type JobDetails = {
  version: 2;
  personalDetailsVersion: 1;
  preferenceIds: string[];
  preferenceTitles: string[];
  dob: string;
  fatherName: string;
  motherName: string;
  gender: string;
  category: string;
  maritalStatus: string;
  alternatePhone: string;
  houseNumber: string;
  village: string;
  postOffice: string;
  block: string;
  district: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  education: Education[];
  experience: string;
  skills: string;
  availability: string;
  preferredLocation: string;
  identityDocumentType: string;
  declaration: "yes";
};
type Submission = {
  action: "submit";
  kind: "JOB";
  targetId: string;
  name: string;
  phone: string;
  email: string;
  qualification: string;
  statement: string;
  consent: "yes";
  website: string;
  aadhaarNumber: string;
  aadhaarMaskedConfirmation: "yes";
  jobDetails: JobDetails;
  submissionSecret: string;
};
type Receipt = { reference: string; secret: string };
type UploadFiles = {
  aadhaar: File;
  signature: File;
  photo?: File;
  education: { key: string; label: string; file: File }[];
  other: File[];
};
type UploadItem = { key: string; category: string; label: string; file: File };

export async function downloadJobApplication(reference: string, secret: string) {
  const response = await fetch("/api/applications/pdf", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reference, secret }),
    cache: "no-store",
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({ message: "Unable to download." }));
    throw new Error(result.message);
  }
  const url = URL.createObjectURL(await response.blob());
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${reference}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function fileOkay(file: File, types: string[]) {
  return file.size > 0 && file.size <= MAX_UPLOAD_BYTES && types.includes(file.type);
}

export function JobApplicationForm({
  targets,
  initialTarget,
  resumeEnabled,
  today,
  applicationStartDate,
  applicationEndDate,
  ageCutoffDate,
  minimumAge,
  maximumAge,
  salaryNote,
}: {
  targets: Target[];
  initialTarget: string;
  resumeEnabled: boolean;
  today: string;
  applicationStartDate: string;
  applicationEndDate: string;
  ageCutoffDate: string;
  minimumAge: number;
  maximumAge: number;
  salaryNote: string;
}) {
  const [step, setStep] = useState(0);
  const [dob, setDob] = useState("");
  const [rows, setRows] = useState([0]);
  const nextRow = useRef(1);
  const secret = useRef("");
  const locked = useRef(false);
  const [preferences, setPreferences] = useState<string[]>(Array.from({ length: 5 }, (_, index) => index === 0 ? initialTarget : ""));
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(false);
  const [summary, setSummary] = useState<Submission | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [pendingFiles, setPendingFiles] = useState<UploadFiles | null>(null);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [resumeBusy, setResumeBusy] = useState(false);
  const [resumeMessage, setResumeMessage] = useState("");

  function read(form: HTMLFormElement): Submission {
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "");
    const education = rows.map((id) => ({
      level: value(`level-${id}`),
      institution: value(`institution-${id}`),
      board: value(`board-${id}`),
      year: value(`year-${id}`),
      result: value(`result-${id}`),
      certificateNumber: value(`certificateNumber-${id}`),
      rollNumber: value(`rollNumber-${id}`),
      issueDate: value(`issueDate-${id}`),
    }));
    const preferenceTitles = preferences.map((id) => targets.find((target) => target.id === id)?.label || "");
    const jobDetails: JobDetails = {
      version: 2,
      personalDetailsVersion: 1,
      preferenceIds: preferences,
      preferenceTitles,
      dob: value("dob"),
      fatherName: value("fatherName"),
      motherName: value("motherName"),
      gender: value("gender"),
      category: value("category"),
      maritalStatus: value("maritalStatus"),
      alternatePhone: value("alternatePhone"),
      houseNumber: value("houseNumber"),
      village: value("village"),
      postOffice: value("postOffice"),
      block: value("block"),
      district: value("district"),
      address: value("address"),
      city: value("city") || value("village"),
      state: value("state"),
      pin: value("pin"),
      education,
      experience: value("experience"),
      skills: value("skills"),
      availability: value("availability"),
      preferredLocation: value("preferredLocation"),
      identityDocumentType: "Aadhaar Card (original only)",
      declaration: "yes",
    };
    return {
      action: "submit",
      kind: "JOB",
      targetId: preferences[0],
      name: value("name"),
      phone: value("phone"),
      email: value("email"),
      qualification: education.map((item) => item.level).join(", ").slice(0, 150),
      statement: value("statement"),
      consent: "yes",
      website: value("website"),
      aadhaarNumber: value("aadhaarNumber"),
      aadhaarMaskedConfirmation: value("aadhaarMaskedConfirmation") as "yes",
      jobDetails,
      submissionSecret: secret.current,
    };
  }

  function collectFiles(form: HTMLFormElement): UploadFiles | null {
    const data = new FormData(form);
    const aadhaar = data.get("aadhaarCard");
    if (!(aadhaar instanceof File) || !aadhaar.size) return null;
    const signature = data.get("signature");
    if (!(signature instanceof File) || !signature.size) return null;
    const photoValue = data.get("photo");
    const photo = photoValue instanceof File && photoValue.size ? photoValue : undefined;
    const education = rows
      .map((id, index) => ({
        key: `education-${index}`,
        label: String(data.get(`level-${id}`) ?? "Qualification"),
        file: data.get(`educationDoc-${id}`),
      }))
      .filter((item): item is { key: string; label: string; file: File } => item.file instanceof File && item.file.size > 0);
    const other = data.getAll("otherDocs").filter((item): item is File => item instanceof File && item.size > 0);
    return { aadhaar, signature, photo, education, other };
  }

  async function sendDocuments(receiptData: Receipt, files: UploadFiles): Promise<string> {
    const uploads: UploadItem[] = [
      { key: "aadhaar-card", category: "IDENTITY", label: "Masked Aadhaar card", file: files.aadhaar },
      { key: "candidate-signature", category: "SIGNATURE", label: "Candidate signature", file: files.signature },
    ];
    if (files.photo) uploads.push({ key: "profile-photo", category: "PHOTO", label: "Passport-size photograph", file: files.photo });
    uploads.push(...files.education.map((item) => ({ key: item.key, category: "EDUCATION", label: item.label, file: item.file })));
    uploads.push(...files.other.map((file, index) => ({ key: `other-${index}`, category: "OTHER", label: "Additional supporting document", file })));
    const optionalFailures: string[] = [];

    for (const item of uploads) {
      const body = new FormData();
      body.set("reference", receiptData.reference);
      body.set("secret", receiptData.secret);
      body.set("documentKey", item.key);
      body.set("category", item.category);
      body.set("label", item.label);
      body.set("file", item.file);
      const response = await fetch("/api/applications/documents", { method: "POST", body, cache: "no-store" });
      const result = await response.json().catch(() => ({ message: "Document upload failed." }));
      if (!response.ok) {
        if (item.category === "IDENTITY" || item.category === "SIGNATURE") throw new Error(result.message || "A mandatory document upload failed.");
        optionalFailures.push(item.label);
      }
    }
    return optionalFailures.length ? `The mandatory masked Aadhaar copy is saved. Optional uploads not saved: ${optionalFailures.join(", ")}. You can still download the application PDF and bring original documents to interview.` : "";
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    const form = event.currentTarget;
    if (step < 4) {
      if (step === 2 && (preferences.some(value => !value) || new Set(preferences).size !== 5)) {
        setMessage("Select all five different post preferences before continuing.");
        return;
      }
      if (step === 1 && !dob) { setMessage("Date of birth: Please select your date of birth from the calendar."); return; }
      const sections = form.querySelectorAll<HTMLElement>(`[data-step="${step}"]`);
      for (const section of sections) {
        const invalid = section.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(":invalid");
        if (invalid) {
          const fieldLabel = invalid.closest("label")?.textContent?.replace(/\\s+/g, " ").trim() || ({name:"Full name",fatherName:"Father’s name",motherName:"Mother’s name",gender:"Gender",maritalStatus:"Marital status",phone:"Mobile number",alternatePhone:"Alternate mobile",houseNumber:"House number / street",address:"Correspondence address",village:"Village / town",postOffice:"Post office",block:"Block / tehsil",district:"District",state:"State",pin:"PIN code",aadhaarNumber:"Aadhaar number",aadhaarMaskedConfirmation:"Masked Aadhaar confirmation"} as Record<string,string>)[invalid.getAttribute("name") || ""];
          setMessage(fieldLabel ? `Please complete this required field: ${fieldLabel}` : "Please complete all required fields in this section.");
          invalid.focus();
          invalid.reportValidity();
          invalid.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
      }
      if (step === 3) {
        const reviewData = read(form);
        if (!isAgeEligible(reviewData.jobDetails.dob, ageCutoffDate, minimumAge, maximumAge)) {
          setMessage(`Applicants must be ${minimumAge}–${maximumAge} years old on ${ageCutoffDate}. Check the date of birth.`);
          return;
        }
        setSummary({ ...reviewData, aadhaarNumber: `XXXX-XXXX-${reviewData.aadhaarNumber.slice(-4)}` });
        setPreview(true);
        setStep(4);
        setMessage("");
        return;
      }
      setMessage("");
      setStep(current => Math.min(4, current + 1));
      return;
    }
    const data = read(form);
    if (!isAgeEligible(data.jobDetails.dob, ageCutoffDate, minimumAge, maximumAge)) {
      setMessage(`Applicants must be ${minimumAge}–${maximumAge} years old on ${ageCutoffDate}. Check the date of birth.`);
      return;
    }
    if (preferences.some((value) => !value) || new Set(preferences).size !== 5) {
      setMessage("Select all five different post preferences.");
      return;
    }
    const files = collectFiles(form);
    if (!files) {
      setMessage("Upload both the masked Aadhaar copy and your signature (each up to 100 KB).");
      return;
    }
    if (!fileOkay(files.aadhaar, DOCUMENT_TYPES)) {
      setMessage("Masked Aadhaar copy must be a PDF, JPG or PNG file up to 100 KB.");
      return;
    }
    if (!fileOkay(files.signature, ["image/jpeg", "image/png"])) {
      setMessage("Candidate signature must be a JPG or PNG image up to 100 KB.");
      return;
    }
    if (files.photo && !fileOkay(files.photo, ["image/jpeg"])) {
      setMessage("Optional photograph must be a JPG/JPEG file up to 100 KB.");
      return;
    }
    if (files.education.some((item) => !fileOkay(item.file, DOCUMENT_TYPES)) || files.other.some((file) => !fileOkay(file, DOCUMENT_TYPES))) {
      setMessage("Each optional certificate or supporting document must be a PDF, JPG or PNG file up to 100 KB.");
      return;
    }
    if (files.other.length > 4) {
      setMessage("You can attach up to four additional supporting documents.");
      return;
    }
    const selectedFiles = [files.aadhaar, files.signature, ...(files.photo ? [files.photo] : []), ...files.education.map((item) => item.file), ...files.other];
    if (selectedFiles.reduce((total, file) => total + file.size, 0) > 1_500 * 1024) {
      setMessage("All selected files together must be no larger than 1.5 MB.");
      return;
    }
    if (!preview) {
      setSummary({ ...data, aadhaarNumber: `XXXX-XXXX-${data.aadhaarNumber.slice(-4)}` });
      setPreview(true);
      setMessage("");
      return;
    }

    locked.current = true;
    setBusy(true);
    setMessage("");
    try {
      if (!secret.current) {
        secret.current = Array.from(crypto.getRandomValues(new Uint8Array(32)), (value) => value.toString(16).padStart(2, "0")).join("");
      }
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, submissionSecret: secret.current }),
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to submit application.");
      const nextReceipt: Receipt = result;
      setPendingFiles(files);
      setReceipt(nextReceipt);
      try {
        const optionalMessage = await sendDocuments(nextReceipt, files);
        setPendingFiles(null);
        setUploadMessage(optionalMessage || "Mandatory Aadhaar and signature documents uploaded successfully. Other document uploads are optional.");
      } catch (error) {
        setUploadMessage(error instanceof Error ? error.message : "A mandatory document upload failed. Retry below.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to submit. Please retry from this form.");
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  async function retryDocuments() {
    if (!receipt || !pendingFiles || uploadBusy) return;
    setUploadBusy(true);
    setUploadMessage("");
    try {
      const optionalMessage = await sendDocuments(receipt, pendingFiles);
      setPendingFiles(null);
      setUploadMessage(optionalMessage || "Masked Aadhaar copy uploaded successfully. All other document uploads are optional.");
    } catch (error) {
      setUploadMessage(error instanceof Error ? error.message : "Upload failed. Please retry.");
    } finally {
      setUploadBusy(false);
    }
  }

  async function uploadResume(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!receipt || resumeBusy) return;
    const data = new FormData(event.currentTarget);
    const file = data.get("file");
    if (!(file instanceof File) || !fileOkay(file, ["application/pdf"])) {
      setResumeMessage("Resume must be a PDF file up to 100 KB.");
      return;
    }
    setResumeBusy(true);
    setResumeMessage("");
    try {
      data.set("reference", receipt.reference);
      data.set("secret", receipt.secret);
      const response = await fetch("/api/applications/resume", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setResumeMessage(result.message);
    } catch (error) {
      setResumeMessage(error instanceof Error ? error.message : "Unable to upload resume.");
    } finally {
      setResumeBusy(false);
    }
  }

  async function download() {
    if (!receipt) return;
    setBusy(true);
    setMessage("");
    try {
      await downloadJobApplication(receipt.reference, receipt.secret);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Download failed.");
    } finally {
      setBusy(false);
    }
  }

  if (receipt) {
    return (
      <section className="hsja-card space-y-4 p-5 sm:p-8">
        <p className="text-sm font-bold uppercase tracking-wide text-primary">Application received</p>
        <h2 className="hsja-heading">Registration successful</h2>
        <div className="rounded-xl border bg-muted/30 p-4">
          <p className="text-sm">Unique registration number</p>
          <strong className="break-all text-xl">{receipt.reference}</strong>
        </div>
        <p>Save your private tracking code separately. It is needed to retrieve your PDF and check interview status. Do not share it publicly.</p>
        <code className="block break-all rounded-lg bg-muted p-3 text-sm">{receipt.secret}</code>
        <Button
          type="button"
          className="hsja-button hsja-button-outline"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(`${receipt.reference}\n${receipt.secret}`);
              setMessage("Registration and tracking code copied.");
            } catch {
              setMessage("Please copy the two values manually.");
            }
          }}
        >Copy registration &amp; tracking code</Button>
        <div className="flex flex-wrap gap-3">
          <Button type="button" disabled={busy || !!pendingFiles} className="hsja-button hsja-button-primary" onClick={download}>
            <Download size={18} />{busy ? "Preparing PDF…" : "Download application PDF"}
          </Button>
          <Link href="/application-status" className="hsja-button hsja-button-outline">Track application</Link>
        </div>
        <div className="rounded-xl border p-4 space-y-2">
          <h3 className="font-bold">Document upload status</h3>
          <Alert role="status">{uploadMessage || "Checking Aadhaar upload…"}</Alert>
          {pendingFiles && (
            <Button type="button" disabled={uploadBusy} onClick={retryDocuments} className="hsja-button hsja-button-outline">
              <RefreshCw size={16} />{uploadBusy ? "Uploading…" : "Retry document upload"}
            </Button>
          )}
        </div>
        {resumeEnabled && (
          <form onSubmit={uploadResume} className="hsja-form space-y-3 rounded-xl border p-4">
            <h3 className="font-bold">Attach optional resume</h3>
            <label>Resume PDF (maximum 100 KB)<Input name="file" type="file" accept="application/pdf,.pdf" required /></label>
            <label><Checkbox name="consent" value="yes" required /> I consent to authorised HSJA recruitment staff reviewing my resume. Do not include government IDs or bank details.</label>
            <Button disabled={resumeBusy} className="hsja-button hsja-button-primary">{resumeBusy ? "Uploading…" : "Upload resume"}</Button>
            {resumeMessage && <Alert role="status">{resumeMessage}</Alert>}
          </form>
        )}
        <div className="rounded-xl bg-muted/30 p-4 text-sm">
          <strong>Important for interview:</strong> Bring a printed copy of this complete application PDF, your original Aadhaar card and the original certificates for every qualification entered. HSJA will check the originals in person. This PDF is not an interview call letter.
        </div>
        {message && <Alert role="status">{message}</Alert>}
      </section>
    );
  }

  if (targets.length < 5) {
    return <p className="hsja-card p-5">Online applications will open after HSJA publishes all five approved vacancy options. Please check again shortly.</p>;
  }

  return (
    <form
      className="hsja-card hsja-form space-y-5 p-4 sm:p-7"
      noValidate
      onSubmit={submit}
      onChange={() => {
        if (preview) {
          setPreview(false);
          setSummary(null);
        }
      }}
    >
      <div className="rounded-xl border bg-muted/30 p-3 text-sm space-y-1">
        <p><strong>Application window:</strong> {applicationStartDate} to {applicationEndDate} (India dates).</p>
        <p><strong>Age eligibility:</strong> {minimumAge}–{maximumAge} years as on {ageCutoffDate}.</p>
        <p><strong>Remuneration:</strong> {salaryNote}</p>
        <p>Interview-based recruitment only. No written examination. Select all five different post preferences. Enter certificate details exactly as printed on your original documents. Upload only a masked Aadhaar copy (first eight digits hidden), up to 100 KB. Photo and other document scans are optional. Bring the printed application PDF, original Aadhaar card and all original educational certificates to the interview.</p>
      </div>

      <div className="rounded-xl border bg-background p-3 sm:p-4"><div className="grid grid-cols-5 gap-2" aria-label="Application progress">{["Email OTP", "Personal", "Education", "Documents", "Review"].map((label, index) => <div key={label} className="min-w-0 text-center"><div className={`mx-auto flex size-8 items-center justify-center rounded-full text-xs font-bold ${index < step ? "bg-emerald-600 text-white" : index === step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{index < step ? "✓" : index + 1}</div><p className={`mt-1 hidden truncate text-[11px] sm:block ${index === step ? "font-semibold text-primary" : "text-muted-foreground"}`}>{label}</p></div>)}</div></div>

      <div data-step="0" hidden={step !== 0}><RecruitmentEmailVerification /></div>
      <div data-step="2" hidden={step !== 2}><fieldset className="space-y-3">
        <legend className="mb-3 text-lg font-bold text-primary">01. Post preferences — all five required</legend>
        {preferences.map((value, index) => (
          <SelectField
            key={index}
            id={"job-preference-" + index}
            name={"preference-" + index}
            label={"Preference " + (index + 1) + " *"}
            value={value}
            onValueChange={(nextValue) => {
              const next = [...preferences];
              next[index] = nextValue || "";
              if (next[index] && next.some((item, itemIndex) => itemIndex !== index && item === next[index])) {
                setMessage("Each preference must be different.");
                next[index] = "";
              } else {
                setMessage("");
              }
              setPreferences(next);
              setPreview(false);
            }}
            required
            placeholder={"Select post preference " + (index + 1)}
            options={targets
              .filter((target) => !preferences.some((item, itemIndex) => itemIndex !== index && item === target.id) || target.id === value)
              .map((target) => ({ value: target.id, label: target.label }))}
          />
        ))}
      </fieldset></div>

      <div data-step="1" hidden={step !== 1}><div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_250px]">
        <div className="space-y-5">
          <fieldset className="space-y-3">
            <legend className="mb-3 text-lg font-bold text-primary">02. Personal details</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>Full name as on Aadhaar card *<Input name="name" required minLength={2} maxLength={100} autoComplete="name" /></label>
              <label>Father&apos;s name *<Input name="fatherName" required minLength={2} maxLength={100} /></label>
              <label>Mother&apos;s name *<Input name="motherName" required minLength={2} maxLength={100} /></label>
              <div className="space-y-2"><span className="block text-sm font-medium">Date of birth *</span><input type="hidden" name="dob" value={dob}/><details className="group rounded-xl border border-input bg-background p-3"><summary className="cursor-pointer list-none font-medium">{dob ? new Date(`${dob}T12:00:00`).toLocaleDateString("en-IN",{day:"2-digit",month:"long",year:"numeric"}) : "Choose date of birth"}</summary><div className="mt-3"><DatePicker value={dob ? new Date(`${dob}T12:00:00`) : undefined} onChange={(date)=>setDob(date ? `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}` : "")} fromDate={new Date(`${eligibleDobRange(ageCutoffDate, minimumAge, maximumAge)?.min || "1900-01-01"}T12:00:00`)} toDate={new Date(`${eligibleDobRange(ageCutoffDate, minimumAge, maximumAge)?.max || today}T12:00:00`)}/></div></details><span className="text-xs text-muted-foreground">Age must be {minimumAge}–{maximumAge} years on {ageCutoffDate}.</span></div>
              <SelectField id="candidate-gender" name="gender" label="Gender *" required options={["Female", "Male", "Other", "Prefer not to say"].map(value => ({ value, label: value }))} />
              <SelectField id="candidate-marital-status" name="maritalStatus" label="Marital status *" required options={["Single", "Married", "Widowed", "Divorced", "Other"].map(value => ({ value, label: value }))} />
              <label>Mobile number *<Input name="phone" type="tel" required pattern="[6-9][0-9]{9}" maxLength={10} autoComplete="tel" /></label>
              <label>Alternate mobile (optional)<Input name="alternatePhone" type="tel" pattern="[6-9][0-9]{9}" maxLength={10} /></label>
            </div>
            <label>House number / street *<Input name="houseNumber" required minLength={1} maxLength={100} /></label>
            <label>Correspondence address *<Textarea name="address" required minLength={5} maxLength={400} rows={3} autoComplete="street-address" /></label>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label>Village / town *<Input name="village" required minLength={2} maxLength={100} /></label>
              <label>Post office *<Input name="postOffice" required minLength={2} maxLength={100} /></label>
              <label>Block / tehsil *<Input name="block" required minLength={2} maxLength={100} /></label>
              <label>District *<Input name="district" required minLength={2} maxLength={100} defaultValue="Hisar" /></label>
              <label>State *<Input name="state" required minLength={2} maxLength={80} defaultValue="Haryana" /></label>
              <label>PIN code *<Input name="pin" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} /></label>
            </div>

          </fieldset>
        </div>


      </div></div>

      <div data-step="2" hidden={step !== 2}><fieldset className="space-y-3">
        <legend className="mb-3 text-lg font-bold text-primary">03. Educational qualifications &amp; original certificate details</legend>
        {rows.map((id, index) => (
          <div key={id} className="space-y-3 rounded-lg border p-3">
            <div className="flex items-center justify-between gap-2">
              <strong>Qualification {index + 1}</strong>
              {rows.length > 1 && (
                <Button type="button" className="hsja-button hsja-button-outline" onClick={() => { setRows((old) => old.filter((item) => item !== id)); setPreview(false); }}>
                  <Trash2 size={15} /> Remove
                </Button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectField id={"education-level-" + id} name={`level-${id}`} label="Qualification level *" required defaultValue={index === 0 ? "Class 8" : "Class 10"} options={levels.map((level) => ({ value: level, label: level }))} />
              <label>School / college / university *<Input name={`institution-${id}`} required minLength={2} maxLength={140} /></label>
              <label>Board / university *<Input name={`board-${id}`} required minLength={2} maxLength={140} /></label>
              <label>Original certificate number *<Input name={`certificateNumber-${id}`} required minLength={1} maxLength={100} /></label>
              <label>Examination roll number *<Input name={`rollNumber-${id}`} required minLength={1} maxLength={100} /></label>
              <label>Certificate issue date *<Input name={`issueDate-${id}`} type="date" min="1950-01-01" max={today} required /></label>
              <label>Passing year *<Input name={`year-${id}`} required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} /></label>
              <label>Marks / grade *<Input name={`result-${id}`} required maxLength={80} placeholder="Percentage / grade / CGPA" /></label>
            </div>
            <label className="block rounded-lg border border-dashed p-3">
              Upload {index === 0 ? "minimum qualification" : "this qualification"} certificate copy (optional)
              <Input name={`educationDoc-${id}`} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" />
              <span className="mt-1 block text-xs text-muted-foreground">Optional · PDF/JPG/PNG · Maximum 100 KB. Original certificate must be brought to interview.</span>
            </label>
          </div>
        ))}
        <Button type="button" disabled={rows.length >= 8} className="hsja-button hsja-button-outline" onClick={() => { const id = nextRow.current++; setRows((old) => [...old, id]); setPreview(false); }}>
          <Plus size={16} /> Add other qualification
        </Button>
        <p className="text-xs text-muted-foreground">Enter every qualification you want HSJA to consider. Original certificate number, roll number, issue date and passing details are required for verification. Scanned copies are optional.</p>
      </fieldset></div>

      <div data-step="3" hidden={step !== 3}><fieldset className="space-y-3 rounded-xl border p-4">
        <legend className="px-1 text-lg font-bold text-primary">04. Document upload</legend>
        <Input type="hidden" name="identityDocumentType" value="Aadhaar Card (original only)" />
        <label className="block rounded-lg border border-dashed p-3">Aadhaar number (12 digits) *
          <Input name="aadhaarNumber" type="password" inputMode="numeric" pattern="[0-9]{12}" maxLength={12} minLength={12} autoComplete="off" required />
          <span className="block text-xs text-muted-foreground">Used only for duplicate prevention. HSJA stores a keyed one-way hash, not the Aadhaar number itself. No UIDAI verification or OTP is performed.</span>
        </label>
        <label className="block rounded-lg border border-dashed p-3">Upload masked Aadhaar card copy *
          <Input name="aadhaarCard" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" required />
          <span className="mt-1 block text-xs text-muted-foreground">Mandatory · PDF/JPG/PNG · Maximum 100 KB · First eight Aadhaar digits must be hidden. Do not upload an unmasked Aadhaar copy.</span>
        </label>
        <label className="flex items-start gap-2 text-sm"><Checkbox name="aadhaarMaskedConfirmation" value="yes" required /> I confirm that the Aadhaar number entered above matches my masked copy and that its first eight digits are hidden.</label>
        <label className="block rounded-lg border border-dashed p-3">Candidate signature *
          <Input name="signature" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" required />
          <span className="mt-1 block text-xs text-muted-foreground">Mandatory · JPG/PNG · Maximum 100 KB. Upload a clear image of your own signature.</span>
        </label>
        <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
          <div className="font-bold">Passport-size photo (optional)</div>
          <div className="mx-auto flex aspect-[3/4] w-32 items-center justify-center overflow-hidden rounded-lg border bg-background">
            {photoPreview ? <Image src={photoPreview} alt="Applicant photo preview" width={128} height={170} unoptimized className="h-full w-full object-cover" /> : <Camera size={32} className="text-muted-foreground" />}
          </div>
          <label>Attach recent photo<Input name="photo" type="file" accept="image/jpeg,.jpg,.jpeg" onChange={(event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; setPhotoPreview(file ? URL.createObjectURL(file) : ""); }} /></label>
          <p className="text-xs text-muted-foreground">JPG/JPEG only · Maximum 100 KB. Optional.</p>
        </div>
      </fieldset><fieldset className="space-y-3">
          <legend className="mb-3 text-lg font-bold text-primary">04. Experience &amp; suitability</legend>
          <label>Work experience * (write Fresher if none)<Textarea name="experience" required minLength={2} maxLength={1200} rows={4} placeholder="Employer, designation, duration and responsibilities" /></label>
          <label>Skills and computer knowledge *<Textarea name="skills" required minLength={2} maxLength={700} rows={3} /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>Availability / notice period *<Input name="availability" required minLength={2} maxLength={120} placeholder="Immediate / 30 days" /></label>
            <label>Preferred work location (optional)<Input name="preferredLocation" maxLength={120} defaultValue="Hisar" /></label>
          </div>
          <label>Why are you suitable for these vacancies? *<Textarea name="statement" required minLength={10} maxLength={3000} rows={4} /></label>
          <label>Other supporting documents (optional)<Input name="otherDocs" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" /><span className="text-xs text-muted-foreground">Experience proof or additional qualification documents · PDF/JPG/PNG · Maximum 100 KB each · Up to four files.</span></label>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="mb-3 text-lg font-bold text-primary">05. Declaration &amp; consent</legend>
          <label className="flex items-start gap-2"><Checkbox name="declaration" value="yes" required /> I declare that the information and certificate details provided are true and that I will bring the original Aadhaar card and original educational certificates for in-person verification.</label>
          <label className="flex items-start gap-2"><Checkbox name="consent" value="yes" required /><span>I consent to authorised HSJA recruitment staff processing the masked Aadhaar copy and application details for duplicate prevention and recruitment contact by email, SMS or WhatsApp. I have read the <Link href="/privacy-policy" className="underline">privacy notice</Link>.</span></label>
          <div hidden><label>Website<Input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <p className="text-sm">{resumeEnabled ? "After registration you may upload an optional private resume PDF (up to 100 KB)." : "Resume upload is currently disabled."}</p>
        </fieldset></div>

      {step === 4 && preview && summary && (
        <div className="space-y-2 rounded-xl border bg-muted/30 p-4">
          <h2 className="font-bold">Review before final submission</h2>
          <p>Preferences: {summary.jobDetails.preferenceTitles.join(" → ")}</p>
          <p>Name: {summary.name} | Mobile: {summary.phone} | Alternate: {summary.jobDetails.alternatePhone || "Not supplied"}</p><p>Father: {summary.jobDetails.fatherName} | Mother: {summary.jobDetails.motherName}</p><p>Gender: {summary.jobDetails.gender} | Category: {summary.jobDetails.category} | Marital status: {summary.jobDetails.maritalStatus}</p>
          <p>Email: {summary.email} | DOB: {summary.jobDetails.dob} | Age on cutoff date: {isAgeEligible(summary.jobDetails.dob, ageCutoffDate, minimumAge, maximumAge) ? "Eligible" : "Not eligible"}</p>
          <p className="whitespace-pre-wrap break-words">Address: {summary.jobDetails.houseNumber}, {summary.jobDetails.address}, {summary.jobDetails.village}, Post Office {summary.jobDetails.postOffice}, Block {summary.jobDetails.block}, District {summary.jobDetails.district}, {summary.jobDetails.state} - {summary.jobDetails.pin}</p>
          <p>Aadhaar number: {summary.aadhaarNumber}</p><p>Masked Aadhaar copy: selected (the first eight digits must be hidden).</p>
          <h3 className="font-bold">Educational qualifications</h3>
          {summary.jobDetails.education.map((row, index) => <p key={index} className="break-words">{row.level} · {row.institution} · Board: {row.board} · Certificate: {row.certificateNumber} · Roll: {row.rollNumber} · Issue: {row.issueDate} · Passing: {row.year} · {row.result}</p>)}
          <p className="whitespace-pre-wrap break-words">Experience: {summary.jobDetails.experience}</p>
          <p className="whitespace-pre-wrap break-words">Skills: {summary.jobDetails.skills}</p>
          <p>Availability: {summary.jobDetails.availability}</p>
          <p>Original ID to bring: Aadhaar Card</p>
          <p>Preferred location: {summary.jobDetails.preferredLocation || "Not supplied"}</p>
          <p className="whitespace-pre-wrap break-words">Statement: {summary.statement}</p>
          <p>Declaration and consent: confirmed.</p>
          <p>Five preferences and original certificate details will be stored with this single application. The masked Aadhaar copy and candidate signature are mandatory uploads.</p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <Button type="button" variant="outline" disabled={busy || step === 0} onClick={() => { setMessage(""); setStep(current => Math.max(0, current - 1)); }}>Previous</Button>
        <button type="submit" disabled={busy} aria-live="polite" className="hsja-button hsja-button-primary disabled:pointer-events-none disabled:opacity-60">
          {busy ? "Submitting…" : step < 4 ? step === 3 ? "Review application" : "Save & Continue" : preview ? "Confirm & submit application" : "Review application"}
        </button>
      </div>
      {message && <Alert variant="destructive" role="alert" className="break-words">{message}</Alert>}
    </form>
  );
}
