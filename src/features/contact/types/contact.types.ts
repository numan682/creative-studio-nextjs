export interface ContactSubmissionDto {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactSubmissionResultDto {
  ok: boolean;
  message: string;
}
