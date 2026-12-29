"use client";
import { useId } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/card";

export function Chart({ title, data, unit = "" }: { title: string; data: { name: string; value: number }[]; unit?: string }) {
  const gradId = `ev-bar-${useId().replace(/:/g, "")}`;
  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-base font-extrabold tracking-tight text-navy">{title}</h2>
        <span className="size-2 rounded-full bg-electric shadow-[0_0_8px_rgba(46,230,138,0.85)]" />
      </div>
      {data.every((d) => !d.value) ? (
        <p className="py-16 text-center text-sm text-muted">No data yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data} margin={{ top: 6, right: 8, left: -6, bottom: 0 }}>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2ee68a" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#0a7d4b" stopOpacity={0.92} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#e6ece9" strokeDasharray="3 3" />
            <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} stroke="#6b7a8a" />
            <YAxis fontSize={11} width={44} allowDecimals={false} tickLine={false} axisLine={false} stroke="#6b7a8a" />
            <Tooltip
              cursor={{ fill: "rgba(46, 230, 138, 0.08)" }}
              contentStyle={{
                backgroundColor: "#071321",
                border: "1px solid rgba(46, 230, 138, 0.3)",
                borderRadius: "12px",
                color: "#fff",
                fontSize: "12px",
                boxShadow: "0 14px 34px -10px rgba(4,11,20,0.45)",
              }}
              itemStyle={{ color: "#2ee68a", fontWeight: 700 }}
              labelStyle={{ color: "rgba(255,255,255,0.7)", marginBottom: "2px" }}
              formatter={(v) => [`${unit}${v}`, title]}
            />
            <Bar dataKey="value" fill={`url(#${gradId})`} radius={[8, 8, 2, 2]} maxBarSize={38} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
