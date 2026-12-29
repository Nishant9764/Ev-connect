import { Alert } from "@/components/ui/card";
import type { ApiResult } from "@/lib/api-client";

export function Feedback({ result }: { result?: ApiResult }) {
  if (!result) return null;
  if (!result.ok) return <Alert tone="danger">{result.error}</Alert>;
  return result.message ? <Alert tone="success">{result.message}</Alert> : null;
}
