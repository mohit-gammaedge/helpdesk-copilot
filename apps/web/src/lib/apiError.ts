// Backend ka error format: { error: { message } }
export function apiError(e: unknown, fallback = 'Something went wrong') {
  const data = (e as { data?: { error?: { message?: string } } } | undefined)?.data;
  return data?.error?.message ?? fallback;
}