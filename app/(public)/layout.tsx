import Link from "next/link";
import { Logo } from "@/components/layouts/logo";
import { Button } from "@/components/ui/button";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 p-4">
          <Logo />
          <nav aria-label="Main" className="order-last flex w-full justify-between gap-4 text-sm sm:order-none sm:w-auto">
            <Link href="/map">Map</Link><Link href="/how-it-works">How it works</Link><Link href="/about">About</Link>
            <Link href="/faq">FAQ</Link><Link href="/contact">Contact</Link>
          </nav>
          <div className="flex gap-1">
            <Button asChild variant="ghost"><Link href="/login">Log in</Link></Button>
            <Button asChild><Link href="/register">Register</Link></Button>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line p-6 text-center text-sm text-muted">
        <Link href="/privacy" className="mr-4">Privacy</Link><Link href="/terms">Terms</Link>
      </footer>
    </div>
  );
}
