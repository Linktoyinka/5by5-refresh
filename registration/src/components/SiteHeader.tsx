"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Event" },
  { href: "/register", label: "Register" },
  { href: "/desk", label: "Staff desk" },
];

export function SiteHeader() {
  const path = usePathname();
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className="on-dark bg-navy text-white">
      <div className="wrap flex h-16 items-center gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-3 no-underline" aria-label="5by5 Register, event home">
          <Image src="/img/5by5-logo-white.png" alt="" width={59} height={30} priority />
          <span aria-hidden="true" className="h-6 w-px bg-white/30" />
          <span className="font-display text-[22px] font-semibold leading-none tracking-wide text-white">Register</span>
        </Link>
        <nav aria-label="Main" className="ml-auto">
          <ul className="flex items-center gap-1 sm:gap-2">
            {NAV.map((item) => (
              <li key={item.href} className={item.href === "/register" ? "hidden sm:block" : undefined}>
                <Link
                  href={item.href}
                  prefetch={false}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`relative flex min-h-11 items-center px-2.5 text-[15px] font-medium no-underline transition-colors sm:px-3 ${
                    isActive(item.href) ? "text-white" : "text-white/75 hover:text-white"
                  }`}
                >
                  {item.label}
                  {isActive(item.href) && (
                    <span aria-hidden="true" className="absolute inset-x-2.5 -bottom-[10px] h-[3px] bg-green sm:inset-x-3" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
