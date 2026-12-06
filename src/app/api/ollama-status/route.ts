export async function GET() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 800);
  try {
    const res = await fetch("http://localhost:11434/api/tags", {
      signal: controller.signal,
    });
    if (!res.ok) {
      return Response.json({ available: false, models: [] });
    }
    const data = (await res.json()) as { models?: Array<{ name: string }> };
    const models = (data.models ?? []).map((m) => m.name);
    return Response.json({ available: models.length > 0, models });
  } catch {
    return Response.json({ available: false, models: [] });
  } finally {
    clearTimeout(timeout);
  }
}
