import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

const control = "min-h-11 w-full rounded-control border border-line bg-white px-3 text-base aria-invalid:border-danger sm:text-sm";

type Base = { label: string; error?: string; hint?: string };

function Wrapper({ id, label, error, hint, children }: Base & { id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      {children}
      {hint && !error && <p id={`${id}-msg`} className="text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-msg`} className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

const describe = (id: string, error?: string, hint?: string) => ({
  id, "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? `${id}-msg` : undefined,
});

export function Input({ label, error, hint, className, ...props }: Base & ComponentProps<"input">) {
  const id = useId();
  return <Wrapper {...{ id, label, error, hint }}><input {...props} {...describe(id, error, hint)} className={cn(control, className)} /></Wrapper>;
}

export function Textarea({ label, error, hint, className, ...props }: Base & ComponentProps<"textarea">) {
  const id = useId();
  return <Wrapper {...{ id, label, error, hint }}><textarea rows={5} {...props} {...describe(id, error, hint)} className={cn(control, "py-2", className)} /></Wrapper>;
}

export function Select({ label, error, hint, className, ...props }: Base & ComponentProps<"select">) {
  const id = useId();
  return <Wrapper {...{ id, label, error, hint }}><select {...props} {...describe(id, error, hint)} className={cn(control, className)} /></Wrapper>;
}

export function Checkbox({ label, error, ...props }: { label: React.ReactNode; error?: string } & ComponentProps<"input">) {
  const id = useId();
  return (
    <div>
      <div className="flex items-start gap-2">
        <input type="checkbox" {...props} {...describe(id, error)} className="mt-0.5 size-4 accent-primary" />
        <label htmlFor={id} className="text-sm">{label}</label>
      </div>
      {error && <p id={`${id}-msg`} className="mt-1 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}
