import { handleContactRequest } from "@/features/contact/server/contact.controller";

const toRecord = (value: unknown): Record<string, unknown> => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
};

const parseBody = async (request: Request): Promise<Record<string, unknown>> => {
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const json = await request.json().catch(() => ({}));
    return toRecord(json);
  }

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const raw = await request.text();
    return Object.fromEntries(new URLSearchParams(raw).entries());
  }

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const entries = Array.from(formData.entries()).map(([key, value]) => [
      key,
      typeof value === "string" ? value : ""
    ]);
    return Object.fromEntries(entries);
  }

  return {};
};

export async function POST(request: Request) {
  const body = await parseBody(request);
  const result = await handleContactRequest(body);

  return new Response(result.message, {
    status: result.ok ? 200 : 400,
    headers: {
      "content-type": "text/plain; charset=utf-8"
    }
  });
}

export async function GET() {
  return new Response("Method Not Allowed", {
    status: 405,
    headers: {
      Allow: "POST",
      "content-type": "text/plain; charset=utf-8"
    }
  });
}
