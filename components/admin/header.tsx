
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
    <header className="flex min-h-16 flex-wrap items-center justify-between gap-2 border-b bg-white px-3 py-3 sm:px-6">
      <div>
        <h1 className="text-lg font-semibold text-gray-800">
          {pageTitle}
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-4">
        <span className="text-sm text-gray-600">
          Welcome, {userName}
        </span>

        <LogoutButton loginPath="/auth/admin" />
      </div>
    </header>
  );
}
