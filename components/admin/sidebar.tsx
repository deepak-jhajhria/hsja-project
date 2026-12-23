
import Link from "next/link";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Users,
  Building2,
  GraduationCap,
  CreditCard,
  Newspaper,
  FileText,
  UserRoundCog,
  Mail,
  AtSign,
} from "lucide-react";

const menuItems = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "Courses",
    href: "/admin/courses",
    icon: BookOpen,
  },
  {
    title: "Admissions",
    href: "/admin/admissions",
    icon: ClipboardList,
  },
  {
    title: "Students",
    href: "/admin/students",
    icon: Users,
  },
  {
    title: "Profile Update Requests",
    href: "/admin/profile-update-requests",
    icon: UserRoundCog,
  },
  {
    title: "Email Change Requests",
    href: "/admin/email-change-requests",
    icon: Mail,
  },
  {
    title: "Change Admin Email",
    href: "/admin/account/email",
    icon: AtSign,
  },
  {
    title: "Training Centres",
    href: "/admin/branches",
    icon: Building2,
  },
  {
    title: "Staff & Teachers",
    href: "/admin/teachers",
    icon: GraduationCap,
  },
  {
    title: "Fees & Payments",
    href: "/admin/payments",
    icon: CreditCard,
  },
  {
    title: "News",
    href: "/admin/news",
    icon: Newspaper,
  },
  {
    title: "Contact Messages",
    href: "/admin/contact-messages",
    icon: Mail,
  },
  {
    title: "Website Pages",
    href: "/admin/pages",
    icon: FileText,
  },
];

export function AdminSidebar() {
  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r bg-white">
      <div className="border-b px-6 py-5">
        <h2 className="text-xl font-bold text-blue-700">
          HSJA
        </h2>
        <p className="text-xs text-gray-500">
          Admin Panel
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-600 transition hover:bg-blue-50 hover:text-blue-700"
            >
              <Icon size={18} />
              <span>{item.title}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t px-5 py-4">
        <p className="text-xs text-gray-500">
          HSJA HINDWAN SEVA JYOTI ASSOCIATION
        </p>
      </div>
    </aside>
  );
}
