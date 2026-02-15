import type { NextApiRequest, NextApiResponse } from "next";
import { handleContactRequest } from "@/features/contact/server/contact.controller";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<string>
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).send("Method Not Allowed");
    return;
  }

  const result = await handleContactRequest((req.body || {}) as Record<string, unknown>);

  res.status(result.ok ? 200 : 400).send(result.message);
}
