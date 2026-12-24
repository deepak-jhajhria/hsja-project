import Link from "next/link";
import {CheckInForm} from "@/components/portal/check-in-form";
export default function Page(){return <section className="space-y-4 p-4 sm:p-6"><h1 className="hsja-heading">Attendance check-in</h1><p>Sign in before scanning a teacher&apos;s active QR code, or enter the token provided in class. Only confirmed enrolments in the assigned batch can check in.</p><CheckInForm/><Link className="underline" href="/student/attendance">My attendance</Link></section>}
