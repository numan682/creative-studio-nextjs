import type { ContactSubmissionDto } from "@/features/contact/types/contact.types";

const sanitizeField = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export const parseContactRequest = (rawBody: Record<string, unknown>): ContactSubmissionDto => ({
  name: sanitizeField(rawBody.name) || sanitizeField(rawBody.full_name),
  email: sanitizeField(rawBody.email),
  subject: sanitizeField(rawBody.subject),
  message: sanitizeField(rawBody.message)
});
