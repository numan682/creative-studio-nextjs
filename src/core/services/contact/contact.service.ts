import nodemailer from "nodemailer";
import { siteConfig } from "@/core/config/site.config";
import type {
  ContactSubmissionDto,
  ContactSubmissionResultDto
} from "@/features/contact/types/contact.types";

export class ContactService {
  private readonly recipient = process.env.CONTACT_RECEIVER || siteConfig.contact.email;

  public async submit(
    payload: ContactSubmissionDto
  ): Promise<ContactSubmissionResultDto> {
    const { name, email, subject, message } = payload;

    if (!name || !email || !subject || !message) {
      return {
        ok: false,
        message: "Please complete the form and try again."
      };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return {
        ok: false,
        message: "Please provide a valid email address."
      };
    }

    const emailBody = [
      "/// Creative Studio ///",
      "",
      `Name: ${name}`,
      `Mail: ${email}`,
      `Subject: ${subject}`,
      "",
      "Message:",
      message
    ].join("\n");

    try {
      const smtpHost = process.env.SMTP_HOST;
      const smtpPort = Number(process.env.SMTP_PORT || 587);
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;
      const smtpSecure = process.env.SMTP_SECURE === "true";

      if (smtpHost && smtpUser && smtpPass) {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpSecure,
          auth: {
            user: smtpUser,
            pass: smtpPass
          }
        });

        await transporter.sendMail({
          from: `"Creative Studio Website" <${smtpUser}>`,
          to: this.recipient,
          replyTo: email,
          subject: `New contact from ${name}: ${subject}`,
          text: emailBody
        });
      } else {
        console.info(
          "[contact-service] SMTP is not configured. Message logged instead of emailed."
        );
        console.info(emailBody);
      }

      return {
        ok: true,
        message: "Thank You! Your message has been sent."
      };
    } catch (error) {
      console.error("[contact-service] Failed to process contact form:", error);
      return {
        ok: false,
        message: "Oops! An error occurred and your message could not be sent."
      };
    }
  }
}

export const contactService = new ContactService();
