import type { JobDetails } from "./recruitment-policy";
export type ApplicationPdfRecord = {
  reference: string;
  name: string;
  email: string | null;
  phone: string;
  qualification: string | null;
  statement: string;
  createdAt: Date;
  jobId: string | null;
  job: { title: string } | null;
  jobDetails: JobDetails | null;
  photoBytes?: Uint8Array | null;
  signatureBytes?: Uint8Array | null;
};
function printable(s: string) {
  return s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\x20-\x7e\n\r]/gu, "?");
}
function pdfString(s: string) {
  return printable(s)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[\r\n]/g, " ");
}
function wrap(s: string, limit = 80) {
  const out: string[] = [];
  for (const paragraph of printable(s).replace(/\r/g, "").split("\n")) {
    let line = "";
    for (let word of paragraph.split(/ +/)) {
      while (word.length > limit) {
        if (line) {
          out.push(line);
          line = "";
        }
        out.push(word.slice(0, limit));
        word = word.slice(limit);
      }
      if (!word) continue;
      if (line && line.length + word.length + 1 > limit) {
        out.push(line);
        line = "";
      }
      line += (line ? " " : "") + word;
    }
    out.push(line);
  }
  return out;
}
function jpegDimensions(
  bytes: Uint8Array
): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = bytes[i + 1];
    i += 2;
    if (
      marker === 0xd8 ||
      marker === 0xd9 ||
      marker === 0x01 ||
      (marker >= 0xd0 && marker <= 0xd7)
    )
      continue;
    if (i + 2 > bytes.length) break;
    const len = (bytes[i] << 8) | bytes[i + 1];
    if (len < 2 || i + len > bytes.length) break;
    if (
      [
        0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce,
        0xcf,
      ].includes(marker)
    ) {
      const height = (bytes[i + 3] << 8) | bytes[i + 4],
        width = (bytes[i + 5] << 8) | bytes[i + 6];
      return width > 0 && height > 0 ? { width, height } : null;
    }
    i += len;
  }
  return null;
}
export function applicationPdf(record: ApplicationPdfRecord): Buffer {
  const details = record.jobDetails;
  const pages: string[] = [];
  let ops: string[] = [];
  let y = 726;
  const photo = record.photoBytes ? jpegDimensions(record.photoBytes) : null;
  const signature = record.signatureBytes ? jpegDimensions(record.signatureBytes) : null;
  const text = (
    s: string,
    x: number,
    at: number,
    size = 10,
    bold = false,
    color = "0.15 0.20 0.23"
  ) =>
    ops.push(
      `BT /${bold ? "F2" : "F1"} ${size} Tf ${color} rg 1 0 0 1 ${x} ${at} Tm (${pdfString(s)}) Tj ET`
    );
  function start() {
    ops = [
      "0.07 0.24 0.20 rg 0 760 595 82 re f",
      "0.85 0.65 0.23 rg 0 757 595 3 re f",
    ];
    text("HSJA", 40, 808, 24, true, "1 1 1");
    text("HINDWAN SEVA JYOTI ASSOCIATION", 40, 787, 12, true, "1 1 1");
    text(
      "JOB APPLICATION | INTERVIEW-BASED RECRUITMENT",
      40,
      772,
      9,
      false,
      "1 1 1"
    );
    y = 731;
    if (photo) {
      ops.push("q 88 0 0 110 465 605 cm /Im1 Do Q");
      text("Applicant photograph", 460, 595, 8, true);
    }
  }
  function finish() {
    ops.push("0.88 0.90 0.88 RG 40 43 m 555 43 l S");
    text("Private applicant copy | hsjahisar.org.in", 40, 28, 9);
    text(`Page ${pages.length + 1}`, 505, 28, 9);
    pages.push(ops.join("\n"));
  }
  function space(h: number) {
    if (y - h < 58) {
      finish();
      start();
      text(record.reference, 40, y, 11, true);
      y -= 26;
    }
  }
  function heading(s: string) {
    space(38);
    ops.push(`0.91 0.94 0.92 rg 40 ${y - 6} 515 22 re f`);
    text(s, 48, y + 1, 11, true, "0.07 0.24 0.20");
    y -= 30;
  }
  function field(label: string, value: string | null | undefined) {
    space(30);
    text(label, 40, y, 9, true);
    y -= 15;
    for (const line of wrap(value || "Not provided", 50)) {
      space(15);
      text(line, 40, y, 10);
      y -= 14;
    }
    y -= 7;
  }
  start();
  text("APPLICATION ACKNOWLEDGEMENT", 40, y, 16, true);
  y -= 25;
  field("Unique registration number", record.reference);
  field(
    "Submitted (IST)",
    record.createdAt
      .toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour12: false })
      .replace(/[^\x20-\x7e]/g, " ")
  );
  field(
    "First preference",
    details?.preferenceTitles?.[0] ||
      details?.vacancyTitle ||
      record.job?.title ||
      "Vacancy no longer listed"
  );
  field("Vacancy ID", record.jobId);
  if (details) {
    if (details.preferenceTitles?.length) {
      heading("01 | Five post preferences");
      details.preferenceTitles.forEach((title, i) =>
        field(`Preference ${i + 1}`, title)
      );
    }
    heading("02 | Applicant details");
    field("Full name", record.name);
    field("Mobile number", record.phone);
    field("Email", record.email);
    field("Date of birth", details.dob);
    field("Father's name", details.fatherName);
    field("Mother's name", details.motherName);
    field("Gender", details.gender);
    field("Category", details.category);
    field("Marital status", details.maritalStatus);
    field("Alternate mobile", details.alternatePhone);
    field("House number / street", details.houseNumber);
    field("Village / town", details.village);
    field("Post office", details.postOffice);
    field("Block / tehsil", details.block);
    field("District", details.district || details.city);
    field(
      "Correspondence address",
      `${details.address}\n${details.village || details.city}, ${details.district || details.city}, ${details.state} - ${details.pin}`
    );
    heading("03 | Educational qualifications & original certificate details");
    for (const e of details.education)
      field(
        e.level,
        `${e.institution}\nBoard / university: ${e.board || "Not supplied"}\nCertificate number: ${e.certificateNumber || "Not supplied"}\nExamination roll number: ${e.rollNumber || "Not supplied"}\nIssue date: ${e.issueDate || "Not supplied"}\nPassing year: ${e.year} | Marks / grade: ${e.result || "Not provided"}`
      );
    heading("04 | Experience and suitability");
    field("Experience", details.experience);
    field("Skills", details.skills);
    field("Availability", details.availability);
    field(
      "Original photo ID to bring",
      details.identityDocumentType || "Not supplied"
    );
    field("Preferred location", details.preferredLocation);
  } else {
    heading("02 | Legacy application");
    field("Applicant", record.name);
    field("Mobile number", record.phone);
    field("Email", record.email);
    field("Qualification", record.qualification);
    field("Note", "This application predates the detailed recruitment form.");
  }
  field("Statement of interest", record.statement);
  heading("05 | Declaration and interview instructions");
  field(
    "Declaration",
    "Applicant confirmed that the details and certificate information submitted are true and consented to processing and contact for this recruitment."
  );
  field(
    "Interview instructions",
    "Bring a printed copy of this complete application PDF, your original Aadhaar card and all original educational certificates entered above. HSJA will verify originals in person. This PDF is not an interview call letter, appointment letter or guarantee of selection. No written examination is part of this recruitment process."
  );
  field("Candidate signature", record.signatureBytes ? "Signature uploaded and stored with this application." : "Not supplied");
  if (signature && record.signatureBytes) {
    space(95);
    heading("Candidate signature preview");
    ops.push(`q 150 0 0 55 48 ${y - 60} cm /Im2 Do Q`);
    y -= 70;
  }
  field(
    "Tracking",
    "Keep your private tracking code separately. Check application status at https://hsjahisar.org.in/application-status. This PDF does not contain the private code."
  );
  finish();
  const objects: string[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];
  let imageId: number | null = null;
  let signatureImageId: number | null = null;
  if (photo && record.photoBytes) {
    imageId = objects.length + 1;
    const bytes = Buffer.from(record.photoBytes);
    objects.push(
      `<< /Type /XObject /Subtype /Image /Width ${photo.width} /Height ${photo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n${bytes.toString("latin1")}\nendstream`
    );
  }
  if (signature && record.signatureBytes) {
    signatureImageId = objects.length + 1;
    const bytes = Buffer.from(record.signatureBytes);
    objects.push(`<< /Type /XObject /Subtype /Image /Width ${signature.width} /Height ${signature.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n${bytes.toString("latin1")}\nendstream`);
  }
  const kids: string[] = [];
  for (const stream of pages) {
    const pageId = objects.length + 1,
      streamId = pageId + 1;
    kids.push(`${pageId} 0 R`);
    const xobject = imageId || signatureImageId ? ` /XObject << ${imageId ? `/Im1 ${imageId} 0 R` : ""} ${signatureImageId ? `/Im2 ${signatureImageId} 0 R` : ""} >>` : "";
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${xobject} >> /Contents ${streamId} 0 R >>`,
      `<< /Length ${Buffer.byteLength(stream, "ascii")} >>\nstream\n${stream}\nendstream`
    );
  }
  objects[1] = `<< /Type /Pages /Count ${pages.length} /Kids [${kids.join(" ")}] >>`;
  const chunks: Buffer[] = [Buffer.from("%PDF-1.4\n", "latin1")];
  const offsets = [0];
  let position = chunks[0].length;
  for (const [i, obj] of objects.entries()) {
    offsets.push(position);
    const chunk = Buffer.from(`${i + 1} 0 obj\n${obj}\nendobj\n`, "latin1");
    chunks.push(chunk);
    position += chunk.length;
  }
  const xref = position;
  const trailer = `xref\n0 ${offsets.length}\n0000000000 65535 f \n${offsets
    .slice(1)
    .map((o) => `${String(o).padStart(10, "0")} 00000 n \n`)
    .join(
      ""
    )}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  chunks.push(Buffer.from(trailer, "latin1"));
  return Buffer.concat(chunks);
}
