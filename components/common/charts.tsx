"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/card";

export function Chart({ title, data, unit = "" }: { title: string; data: { name: string; value: number }[]; unit?: string }) {
  return (
    <Card>
      <h2 className="mb-3 font-bold">{title}</h2>
      {data.every((d) => !d.value) ? <p className="py-16 text-center text-sm text-muted">No data yet.</p> : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data}>
            <CartesianGrid vertical={false} stroke="#dfe5e2" />
            <XAxis dataKey="name" fontSize={11} tickLine={false} />
            <YAxis fontSize={11} width={44} allowDecimals={false} tickLine={false} axisLine={false} />
            <Tooltip formatter={(v) => [`${unit}${v}`, title]} />
            <Bar dataKey="value" fill="#0a7d4b" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
