import { contactService } from "@/core/services/contact/contact.service";
import { parseContactRequest } from "@/features/contact/server/contact-request.parser";
import type { ContactSubmissionResultDto } from "@/features/contact/types/contact.types";

export const handleContactRequest = async (
  rawBody: Record<string, unknown>
): Promise<ContactSubmissionResultDto> => {
  const payload = parseContactRequest(rawBody);
  return contactService.submit(payload);
};
