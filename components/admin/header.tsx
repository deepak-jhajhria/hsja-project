
import { LogoutButton } from "@/components/auth/logout-button";

type AdminHeaderProps = {
  userName: string;
  pageTitle: string;
};

export function AdminHeader({
  userName,
  pageTitle,
}: AdminHeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6">
      <div>
        <h1 className="text-lg font-semibold text-gray-800">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-600">
          Welcome, {userName}
        </span>

        <LogoutButton />
      </div>
    </header>
  );
}
