import { Logo } from "@/components/layouts/logo";
import { Card } from "@/components/ui/card";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center bg-navy px-4 py-8">
      <div className="mb-6 text-white"><Logo /></div>
      <Card className="w-full max-w-md">{children}</Card>
    </main>
  );
}
