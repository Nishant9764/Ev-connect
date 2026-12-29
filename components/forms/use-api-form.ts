"use client";
import { useState } from "react";
import { useForm, type DefaultValues, type FieldValues, type Path, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { api, type ApiResult } from "@/lib/api-client";

/** Shared validation, loading, feedback and duplicate-submit handling. */
export function useApiForm<V extends FieldValues>(
  schema: z.ZodType<unknown, V>, url: string, method: "POST" | "PATCH",
  defaults: DefaultValues<V>, onSuccess?: (result: ApiResult, reset: () => void) => void,
) {
  const [result, setResult] = useState<ApiResult>();
  // `raw` sends the untransformed values; the server validates and normalises them itself.
  const form = useForm<V>({ resolver: zodResolver(schema, undefined, { raw: true }) as Resolver<V>, defaultValues: defaults });
  const submit = form.handleSubmit(async (values) => {
    setResult(undefined);
    const res = await api(url, method, values);
    setResult(res);
    for (const [field, message] of Object.entries(res.fields ?? {})) form.setError(field as Path<V>, { message });
    if (res.ok) onSuccess?.(res, () => form.reset());
  });
  const error = (field: Path<V>) => form.formState.errors[field]?.message as string | undefined;
  return { form, submit, result, error, busy: form.formState.isSubmitting };
}
