export type SubmissionStatus =
  | "Received"
  | "Awaiting Review"
  | "Rights Verification"
  | "Approved"
  | "Rejected"
  | "Requires Additional Information"
  | "Withdrawn";

export const SUBMISSION_STATUSES: SubmissionStatus[] = [
  "Received",
  "Awaiting Review",
  "Rights Verification",
  "Approved",
  "Rejected",
  "Requires Additional Information",
  "Withdrawn",
];

export interface Contributor {
  contributor_id: string;
  full_name: string;
  email: string;
  phone?: string;
  country: string;
  region?: string;
  creative_role: string;
  created_at: string;
}

export interface Permissions {
  permission_id: string;
  submission_id: string;
  ownership_declaration: boolean;
  authorize_use: boolean;
  ai_training_permission: boolean;
  research_permission: boolean;
  public_display_permission: boolean;
  creative_demonstration_permission: boolean;
  commercial_use_permission: boolean;
  third_party_rights_status: string;
  community_authorization_status: string;
  agreement_version: string;
  consent_timestamp: string;
  consent_evidence: string;
}

export interface Submission {
  submission_id: string;
  contributor_id: string;
  title: string;
  description: string;
  content_type: string;
  language: string;
  genre: string;
  region_context?: string;
  text_content?: string;
  uploaded_file_urls: string[];
  submission_status: SubmissionStatus;
  submitted_at: string;
  // denormalised for admin display
  contributor_name?: string;
  contributor_email?: string;
  permissions?: Permissions;
  review_flags?: { legal: boolean; cultural: boolean };
}

export interface Review {
  review_id: string;
  submission_id: string;
  reviewer_id: string;
  review_status: SubmissionStatus;
  rights_review: string;
  quality_review: string;
  cultural_review: string;
  review_notes: string;
  reviewed_at: string;
}

export const CONTENT_TYPES = [
  "Short story",
  "Folktale or traditional narrative",
  "Novel or book excerpt",
  "Movie screenplay",
  "Television script",
  "Theatre or stage play",
  "Original song lyrics",
  "Poetry",
  "Documentary script",
  "Interview transcript",
  "Oral history",
  "Ghanaian language text",
  "Cultural documentation",
  "Other",
];

export const LANGUAGES = [
  "English",
  "Twi (Akan)",
  "Fante",
  "Ewe",
  "Ga",
  "Dagbani",
  "Hausa",
  "Nzema",
  "Bono",
  "Gonja",
  "Kasem",
  "Dagaare",
  "Ghanaian Pidgin English",
  "Other Ghanaian language",
  "Other",
];

export const GHANA_REGIONS = [
  "Ahafo",
  "Bono",
  "Bono East",
  "Central",
  "Eastern",
  "Greater Accra",
  "North East",
  "Northern",
  "Oti",
  "Savannah",
  "Upper East",
  "Upper West",
  "Volta",
  "Western",
  "Western North",
  "Outside Ghana / Diaspora",
];

export const AGREEMENT_VERSION = "v1.0-2026-12-07";
export const MAX_FILE_SIZE_MB = 50;
export const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".txt", ".mp3", ".wav", ".mp4", ".mov", ".fountain", ".md"];
export const ACCEPTED_MIME = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "video/mp4",
  "video/quicktime",
];
