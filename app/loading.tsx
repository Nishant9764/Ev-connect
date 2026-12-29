import { Skeleton } from "@/components/ui/card";

export default function Loading() {
  return <div aria-busy="true" aria-label="Loading" className="mx-auto max-w-3xl space-y-4 p-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-40" /></div>;
}
