"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Github } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/consult", label: "Consult" },
  { href: "/scoreboard", label: "BhashaBench" },
  { href: "/texts", label: "Texts" },
  { href: "/architecture", label: "Architecture" },
];

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="container flex h-16 items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-md bg-gradient-to-br from-saffron-500 to-haldi-500 text-white shadow-sm ring-1 ring-saffron-300/70">
            <Leaf className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-tight">
              Ayurveda Copilot <span className="text-saffron-700">Bharat</span>
            </div>
            <div className="text-[11px] text-muted-foreground font-devanagari">
              आयुर्वेद सहायक · शास्त्र-आधारित
            </div>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                  active
                    ? "bg-saffron-100 text-saffron-800"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
            <Link href="/settings">Settings</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/consult">Open Consult</Link>
          </Button>
          <Button
            asChild
            size="icon"
            variant="ghost"
            className="hidden md:inline-flex"
            aria-label="GitHub"
          >
            <Link
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
            >
              <Github className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
