import { Link, useLocation } from "wouter";
import { Download } from "lucide-react";

export function Navigation() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" data-testid="link-home">
          <div className="flex items-center gap-2 hover-elevate active-elevate-2 rounded-md px-3 py-2 cursor-pointer">
            <Download className="h-5 w-5 text-primary" />
            <span className="text-lg font-semibold">VideoDownloader</span>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          <Link href="/admin" data-testid="link-admin">
            <div className={`px-4 py-2 rounded-md text-sm font-medium transition-colors hover-elevate active-elevate-2 cursor-pointer ${
              location === "/admin" ? "bg-muted" : ""
            }`}>
              Admin
            </div>
          </Link>
        </nav>
      </div>
    </header>
  );
}
