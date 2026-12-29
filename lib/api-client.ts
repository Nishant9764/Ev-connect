export type ApiResult = {
  ok: boolean; message?: string; redirect?: string; sticky?: boolean; error?: string; code?: string;
  fields?: Record<string, string>;
};

export async function api(url: string, method: "POST" | "PATCH" | "DELETE", body?: unknown): Promise<ApiResult> {
  try {
    const res = await fetch(url, {
      method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined,
    });
    return { ...(await res.json()), ok: res.ok };
  } catch {
    return { ok: false, error: "Could not reach the server. Check your connection and try again." };
  }
}
