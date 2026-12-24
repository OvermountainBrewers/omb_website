"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { containerStyle } from "@/components/section";
import { DISCORD_INVITE_URL } from "@/lib/club";
import { cn } from "@/lib/utils";

const links = [
  { href: "/members", label: "Members" },
  { href: "/learn", label: "Learn" },
  { href: "/activities", label: "Activities" },
  { href: "/meeting-minutes", label: "Meeting Minutes" },
  { href: "/resources", label: "Resources" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const pathname = usePathname();

  if (pathname?.includes("/cms")) return <></>;

  return <NavContent pathname={pathname ?? "/"} />;
}

function NavContent({ pathname }: { pathname: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="relative z-20">
      <nav
        aria-label="Main"
        className={cn(containerStyle, "flex h-[72px] items-center gap-6")}
      >
        <Link
          href="/"
          onClick={close}
          className="mr-auto flex items-center gap-3 rounded-sm"
        >
          {/* The club's logo, drawn in the light green so it reads on the
              dark ground (the logo's own green is too dark for it). */}
          <span
            aria-hidden="true"
            className="block h-8 w-[120px] bg-club-green-light [mask:url(/omb_header.svg)_left_center/contain_no-repeat]"
          />
          <span className="sr-only font-display text-lg font-bold uppercase leading-none tracking-wide text-foreground sm:not-sr-only">
            Overmountain Brewers
          </span>
        </Link>

        <ul className="hidden items-center gap-1 xl:flex">
          {links.map((link) => (
            <li key={link.href}>
              <NavLink link={link} current={isCurrent(link.href)} />
            </li>
          ))}
        </ul>
        <Button asChild size="sm" className="hidden sm:inline-flex">
          <Link href={DISCORD_INVITE_URL}>Discord</Link>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="xl:hidden"
          aria-expanded={isOpen}
          aria-controls="site-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          onClick={() => setIsOpen((current) => !current)}
        >
          {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
      </nav>

      {isOpen && (
        <div
          id="site-menu"
          className="absolute inset-x-0 top-full border-y border-border bg-background shadow-2xl xl:hidden"
        >
          <ul className={cn(containerStyle, "py-3")}>
            {links.map((link) => (
              <li
                key={link.href}
                className="border-b border-border last:border-b-0"
              >
                <Link
                  href={link.href}
                  onClick={close}
                  aria-current={isCurrent(link.href) ? "page" : undefined}
                  className="block py-4 font-display text-2xl font-semibold text-foreground aria-[current=page]:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="pb-2 pt-4 sm:hidden">
              <Button asChild className="w-full">
                <Link href={DISCORD_INVITE_URL} onClick={close}>
                  Join us on Discord
                </Link>
              </Button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}

function NavLink({
  link,
  current,
}: {
  link: { href: string; label: string };
  current: boolean;
}) {
  return (
    <Link
      href={link.href}
      aria-current={current ? "page" : undefined}
      className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:underline aria-[current=page]:decoration-primary aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
    >
      {link.label}
    </Link>
  );
}
