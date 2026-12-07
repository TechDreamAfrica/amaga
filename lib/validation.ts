import {
  ACCEPTED_EXTENSIONS,
  ACCEPTED_MIME_TYPES,
  MAX_FILES,
  MAX_FILE_BYTES,
  MAX_TEXT_CHARS,
  MAX_TOTAL_BYTES,
  type ContentType,
  COMMUNITY_SENSITIVE_TYPES,
} from "./constants";
import type { SubmissionDraftInput } from "./types";
import { formatBytes } from "./utils";

export type FieldErrors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateFile(file: File): string | null {
  const name = file.name.toLowerCase();
  const hasAllowedExt = ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
  if (!hasAllowedExt) {
    return `“${file.name}” is not an accepted file type. Allowed: ${ACCEPTED_EXTENSIONS.join(", ")}.`;
  }
  const typeOk = !file.type || ACCEPTED_MIME_TYPES.includes(file.type);
  if (!typeOk && !["application/octet-stream"].includes(file.type)) {
    return `“${file.name}” has an unsupported content type (${file.type}).`;
  }
  if (file.size > MAX_FILE_BYTES) {
    return `“${file.name}” is ${formatBytes(file.size)}. Each file must be under ${formatBytes(MAX_FILE_BYTES)}.`;
  }
  if (file.size === 0) {
    return `“${file.name}” appears to be empty.`;
  }
  return null;
}

export function isCommunitySensitive(contentType: string) {
  return COMMUNITY_SENSITIVE_TYPES.includes(contentType as ContentType);
}

export function validateSubmission(input: SubmissionDraftInput): FieldErrors {
  const errors: FieldErrors = {};

  if (!input.full_name.trim()) errors.full_name = "Please enter your full name.";
  else if (input.full_name.trim().length < 2) errors.full_name = "Please enter your full name.";

  if (!input.email.trim()) errors.email = "Please enter your email address.";
  else if (!EMAIL_RE.test(input.email.trim())) errors.email = "Please enter a valid email address.";

  if (input.phone && !/^[+\d][\d\s()-]{6,19}$/.test(input.phone.trim())) {
    errors.phone = "Please enter a valid phone number, or leave it blank.";
  }

  if (!input.country.trim()) errors.country = "Please select your country.";
  if (!input.creative_role.trim()) errors.creative_role = "Please select your profession or creative role.";
  if (!input.content_type.trim()) errors.content_type = "Please choose the type of contribution.";
  if (!input.title.trim()) errors.title = "Please add the title of the work.";
  else if (input.title.trim().length > 160) errors.title = "Please keep the title under 160 characters.";
  if (!input.description.trim()) errors.description = "Please add a short description.";
  else if (input.description.trim().length < 30)
    errors.description = "Please write at least a short paragraph (30+ characters).";
  if (!input.language.trim()) errors.language = "Please identify the language of the work.";
  if (!input.genre.trim()) errors.genre = "Please choose a genre or creative category.";

  const hasText = input.text_content.trim().length > 0;
  if (!hasText && input.files.length === 0) {
    errors.content = "Please paste your content or attach at least one file.";
  }
  if (input.text_content.length > MAX_TEXT_CHARS) {
    errors.content = `Pasted text is too long for the form (max ${MAX_TEXT_CHARS.toLocaleString()} characters). Please upload a document instead.`;
  }
  if (input.files.length > MAX_FILES) {
    errors.content = `You can attach up to ${MAX_FILES} files per submission.`;
  }
  const fileError = input.files.map(validateFile).find(Boolean);
  if (fileError) errors.content = fileError;
  const total = input.files.reduce((sum, f) => sum + f.size, 0);
  if (total > MAX_TOTAL_BYTES) {
    errors.content = `Total upload size ${formatBytes(total)} exceeds the ${formatBytes(MAX_TOTAL_BYTES)} limit.`;
  }

  if (!input.ownership_declaration) errors.ownership = "You must confirm ownership or authority to submit.";
  if (!input.consent) errors.consent = "Please confirm that you authorise use for the permissions you selected.";
  if (!input.agreement_accepted) errors.agreement = "Please confirm you have read the contribution agreement.";

  const anyPermission =
    input.ai_training_permission ||
    input.research_permission ||
    input.public_display_permission ||
    input.demonstration_permission;
  if (!anyPermission && !input.commercial_use_permission && !input.permission_opt_out) {
    errors.permissions =
      "Select at least one permission, or choose “no permissions” below to submit for review only.";
  }

  if (!input.third_party_rights_status) {
    errors.third_party = "Please tell us about ownership of the material.";
  }
  if (input.third_party_rights_status !== "original" && !input.third_party_details?.trim()) {
    errors.third_party_details = "Please describe who else is involved or who holds rights.";
  }
  if (isCommunitySensitive(input.content_type) && !input.community_authorization_status) {
    errors.community = "This type of work requires a community authorisation status.";
  }

  return errors;
}
