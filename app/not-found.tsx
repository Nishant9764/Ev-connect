import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md p-10 text-center">
      <h1 className="mb-4 text-xl font-bold">Page not found</h1>
      <Button asChild><Link href="/">Go home</Link></Button>
    </main>
  );
}
