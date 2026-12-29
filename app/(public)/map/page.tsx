import { Explorer } from "@/components/maps/explorer";

export const metadata = { title: "Charging map" };

export default function Page() {
  return <div className="mx-auto max-w-6xl p-4"><h1 className="mb-3 text-2xl font-extrabold">Charging map</h1><Explorer /></div>;
}
