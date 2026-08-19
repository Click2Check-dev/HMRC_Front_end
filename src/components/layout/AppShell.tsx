import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BookOpen, FileText, FolderOpen, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/authContext";
import { API_BASE_URL } from "@/lib/api";

function Logo() {
  const [broken, setBroken] = useState(false);

  if (broken) {
    // Falls back to text if /public/logo.png hasn't been added yet.
    return <span className="font-semibold text-foreground">Click2Check</span>;
  }

  return (
    <img
      src="/logo.png"
      alt="Click2Check"
      className="h-7 w-auto"
      onError={() => setBroken(true)}
    />
  );
}

const navItems = [
  { to: "/", label: "Cases", icon: FolderOpen, end: true },
  { to: "/new", label: "New case", icon: FileText, end: false },
];

export function AppShell() {
  const { client, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-border bg-card px-6">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="text-sm text-muted-foreground">
            HMRC Verification
          </span>
          {client && (
            <span className="ml-2 rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
              Welcome, {client.name || client.external_client_id}
            </span>
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          Log out
        </Button>
      </header>

      <div className="flex flex-1 min-h-0">
        <aside className="w-64 flex-shrink-0 border-r border-border bg-muted/40 p-4">
          <nav className="flex flex-col gap-2">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-4 rounded-xl px-4 py-3.5 text-base font-medium transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-card hover:text-foreground"
                  }`
                }
              >
                <Icon className="h-5 w-5" />
                {label}
              </NavLink>
            ))}
            <a
              href={`${API_BASE_URL}/docs/`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-xl px-4 py-3.5 text-base font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
            >
              <BookOpen className="h-5 w-5" />
              Documentation
            </a>
          </nav>
        </aside>

        <main className="flex-1 min-w-0 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
