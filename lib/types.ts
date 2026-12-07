import type { SubmissionStatus } from "./constants";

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

export interface SubmissionFile {
  name: string;
  size: number;
  type: string;
  /** Download URL in Firebase Storage; in demo mode a session-only object URL */
  url?: string;
  /** Storage object path (private by default) */
  path?: string;
}

export interface PermissionRecord {
  permission_id: string;
  submission_id: string;
  ownership_declaration: boolean;
  ai_training_permission: boolean;
  research_permission: boolean;
  public_display_permission: boolean;
  demonstration_permission: boolean;
  commercial_use_permission: boolean;
  /** Contributor explicitly submits without granting any permission */
  permission_opt_out: boolean;
  third_party_rights_status: string;
  third_party_details?: string;
  community_authorization_status: string;
  agreement_version: string;
  consent_timestamp: string | null;
  consent_evidence: string;
}

export interface ReviewRecord {
  review_id: string;
  submission_id: string;
  reviewer_id: string;
  review_status: SubmissionStatus;
  rights_review: "pending" | "clear" | "flagged" | "failed";
  quality_review: "pending" | "accepted" | "needs_work" | "declined";
  cultural_review: "pending" | "clear" | "flagged" | "needs_community_input";
  review_notes: string;
  reviewed_at: string;
}

export interface Submission {
  submission_id: string;
  contributor_id: string;
  reference: string;
  title: string;
  description: string;
  content_type: string;
  language: string;
  genre: string;
  region_context?: string;
  text_content: string;
  uploaded_files: SubmissionFile[];
  submission_status: SubmissionStatus;
  submitted_at: string;
  updated_at?: string;
  contributor: Contributor;
  permissions: PermissionRecord;
  reviews: ReviewRecord[];
  flags: {
    legal_review: boolean;
    cultural_review: boolean;
    information_requested: boolean;
  };
  /** Marks a record as approved for training vs reference-only in exports */
  dataset_scope?: "training_approved" | "reference_only";
}

export interface SubmissionDraftInput {
  full_name: string;
  email: string;
  phone?: string;
  country: string;
  region?: string;
  creative_role: string;
  content_type: string;
  title: string;
  description: string;
  language: string;
  genre: string;
  region_context?: string;
  text_content: string;
  files: File[];
  ownership_declaration: boolean;
  consent: boolean;
  ai_training_permission: boolean;
  research_permission: boolean;
  public_display_permission: boolean;
  demonstration_permission: boolean;
  commercial_use_permission: boolean;
  /** Contributor explicitly submits without granting any permission */
  permission_opt_out: boolean;
  third_party_rights_status: string;
  third_party_details?: string;
  community_authorization_status: string;
  agreement_accepted: boolean;
}

export type StoreMode = "firebase" | "demo";
