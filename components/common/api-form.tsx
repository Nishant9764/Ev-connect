"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/field";
import { Alert } from "@/components/ui/card";
import { api, type ApiResult } from "@/lib/api-client";
import { cn } from "@/lib/utils/cn";

export type FieldDef = {
  name: string; label: string;
  type?: "text" | "number" | "tel" | "time" | "date" | "textarea" | "select" | "checkbox" | "checks";
  options?: (string | [string, string])[];
  value?: string | number | boolean | string[];
  required?: boolean; hint?: string; wide?: boolean; numeric?: boolean;
};

const pair = (o: string | [string, string]) => (typeof o === "string" ? [o, o.replace(/_/g, " ")] : o);

/** A form described by data. The server validates; field errors are shown inline. */
export function ApiForm({ url, method = "POST", fields, submit, extra, reset, className }: {
  url: string; method?: "POST" | "PATCH"; fields: FieldDef[]; submit: string;
  extra?: Record<string, unknown>; reset?: boolean; className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ApiResult>();
  const sending = useRef(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    const form = event.currentTarget;
    const data = new FormData(form);
    const body: Record<string, unknown> = { ...extra };
    for (const f of fields) {
      if (f.type === "checkbox") body[f.name] = data.has(f.name);
      else if (f.type === "checks") body[f.name] = data.getAll(f.name);
      else {
        const value = String(data.get(f.name) ?? "");
        if (f.type === "number" || f.numeric) body[f.name] = value === "" ? undefined : Number(value);
        else body[f.name] = value;
      }
    }
    const res = await api(url, method, body);
    setResult(res);
    setBusy(false);
    sending.current = false;
    if (!res.ok) return;
    toast.success(res.message ?? "Saved.");
    if (res.redirect) router.push(res.redirect);
    if (reset) form.reset();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} method="post" className={cn("grid gap-4 sm:grid-cols-2", className)}>
      {result && !result.ok && <div className="sm:col-span-2"><Alert tone="danger">{result.error}</Alert></div>}
      {fields.map((f) => {
        const common = { name: f.name, label: f.label, hint: f.hint, error: result?.fields?.[f.name], required: f.required };
        const wide = f.wide || f.type === "textarea" || f.type === "checks";
        return (
          <div key={f.name} className={cn(wide && "sm:col-span-2")}>
            {f.type === "textarea" ? <Textarea {...common} rows={3} defaultValue={f.value as string} />
              : f.type === "select" ? (
                <Select {...common} defaultValue={f.value as string}>
                  {f.options!.map((o) => { const [v, t] = pair(o); return <option key={v} value={v}>{t}</option>; })}
                </Select>
              ) : f.type === "checkbox" ? <Checkbox name={f.name} label={f.label} defaultChecked={f.value as boolean} />
              : f.type === "checks" ? (
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold">{f.label}</legend>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    {f.options!.map((o) => { const [v, t] = pair(o); return <Checkbox key={v} name={f.name} value={v} label={t} defaultChecked={(f.value as string[] | undefined)?.includes(v)} />; })}
                  </div>
                  {common.error && <p className="mt-1 text-xs font-medium text-danger">{common.error}</p>}
                </fieldset>
              ) : <Input {...common} type={f.type ?? "text"} step={f.type === "number" ? "any" : f.type === "time" ? 60 : undefined} defaultValue={f.value as string} />}
          </div>
        );
      })}
      <div className="sm:col-span-2"><Button disabled={busy}>{busy ? "Please wait…" : submit}</Button></div>
    </form>
  );
}
