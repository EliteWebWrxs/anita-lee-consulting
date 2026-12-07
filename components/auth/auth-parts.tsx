import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** H1 (serif 1.75rem) and optional body for an auth page (design-spec 6.2). */
export function AuthHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header>
      <h1 className="font-serif text-[1.75rem] leading-tight font-semibold">{title}</h1>
      {children && <div className="mt-3 text-(--m-text)">{children}</div>}
    </header>
  );
}

/** Labelled 56 px email field. */
export function EmailField({ id = "email", label }: { id?: string; label: string }) {
  return (
    <div>
      <Label htmlFor={id}>
        {label}
      </Label>
      <Input id={id} name="email" type="email" inputMode="email" autoComplete="email" required className="mt-3" />
    </div>
  );
}

/** Text links under an auth form, each in a 48 px row. */
export function AuthLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <ul className="mt-6 border-t border-(--m-line)">
      {links.map((link) => (
        <li key={link.href} className="border-b border-(--m-line)">
          <Link href={link.href} className="flex min-h-12 items-center font-semibold text-(--m-primary) hover:underline">
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
