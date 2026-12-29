import Link from "next/link";
import { Zap } from "lucide-react";

export const Logo = () => (
  <Link href="/" className="inline-flex items-center gap-2 text-lg font-extrabold tracking-tight">
    <Zap aria-hidden className="size-5 fill-electric text-electric" /> EV CONNECT
  </Link>
);
