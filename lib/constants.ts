export const AGREEMENT_VERSION = "1.0";
export const PRIVACY_VERSION = "1.0";

/** Hard limits enforced on the client and mirrored in firebase/storage.rules */
export const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB per file
export const MAX_FILES = 5;
export const MAX_TEXT_CHARS = 200_000;
export const MAX_TOTAL_BYTES = 100 * 1024 * 1024; // 100 MB per submission

export const ACCEPTED_EXTENSIONS = [
  ".pdf",
  ".docx",
  ".doc",
  ".txt",
  ".rtf",
  ".mp3",
  ".wav",
  ".m4a",
  ".mp4",
  ".mov",
  ".fdx",
  ".fountain",
] as const;

export const ACCEPTED_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/rtf",
  "text/plain",
  "text/rtf",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/mp4",
  "audio/x-m4a",
  "video/mp4",
  "video/quicktime",
  "application/octet-stream", // some browsers do not report .fdx / .fountain
];

export const ACCEPTED_TYPES_LABEL =
  "PDF, DOCX, DOC, TXT, RTF, MP3, WAV, M4A, MP4, MOV, FDX or Fountain";

export type ContentType =
  | "Short story"
  | "Folktale or traditional narrative"
  | "Novel or book excerpt"
  | "Movie screenplay"
  | "Television script"
  | "Theatre or stage play"
  | "Original song lyrics"
  | "Poetry"
  | "Documentary script"
  | "Interview transcript"
  | "Oral history"
  | "Ghanaian language text"
  | "Cultural documentation"
  | "Other";

export const CONTENT_TYPES: ContentType[] = [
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

/** Types that carry community / third-party rights questions */
export const COMMUNITY_SENSITIVE_TYPES: ContentType[] = [
  "Folktale or traditional narrative",
  "Oral history",
  "Cultural documentation",
  "Ghanaian language text",
  "Interview transcript",
];

export const GHANAIAN_LANGUAGES = [
  "English",
  "Twi (Akan)",
  "Fante (Mfantse)",
  "Akuapem Twi",
  "Asante Twi",
  "Ewe",
  "Ga",
  "Dangme",
  "Dagbani",
  "Mampruli",
  "Dagaare",
  "Kasem",
  "Gonja",
  "Nzema",
  "Ahanta",
  "Bono",
  "Fulfulde",
  "Hausa",
  "Guan",
  "Twi / English (mixed)",
  "Other (specify in description)",
];

export const GENRES = [
  "Drama",
  "Comedy",
  "Folklore and myth",
  "Historical",
  "Romance",
  "Thriller and crime",
  "Science fiction and fantasy",
  "Children and young adult",
  "Spiritual and religious",
  "Social realism",
  "Afrobeat and highlife",
  "Gospel",
  "Hip hop and rap",
  "Traditional and cultural music",
  "Experimental",
  "Documentary and non-fiction",
  "Other",
];

export const CREATIVE_ROLES = [
  "Storyteller",
  "Author / writer",
  "Poet",
  "Musician / songwriter",
  "Screenwriter",
  "Film producer / director",
  "Actor / theatre practitioner",
  "Documentary filmmaker",
  "Cultural researcher",
  "Historian",
  "Language researcher",
  "Student",
  "Traditional knowledge custodian",
  "Creative organisation",
  "Other",
];

export const REGIONS = [
  "Greater Accra",
  "Ashanti",
  "Western",
  "Western North",
  "Central",
  "Eastern",
  "Volta",
  "Oti",
  "Northern",
  "Savannah",
  "North East",
  "Upper East",
  "Upper West",
  "Bono",
  "Bono East",
  "Ahafo",
  "Outside Ghana",
  "Prefer not to say",
];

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

export const THIRD_PARTY_OPTIONS = [
  {
    value: "original",
    label: "Entirely my own original work",
    description: "No other person, community or rights holder contributed to or owns this material.",
  },
  {
    value: "co_created",
    label: "Co-created with other contributors",
    description: "Other creators are involved and their written authorisation is required.",
  },
  {
    value: "traditional",
    label: "Traditional or community-owned expression",
    description: "The work belongs to a community or is inherited cultural knowledge.",
  },
  {
    value: "third_party",
    label: "Contains third-party material",
    description: "Text, lyrics, recordings or images owned by someone else are included.",
  },
  {
    value: "licensed",
    label: "Licensed or commissioned work",
    description: "A publisher, label, studio or client holds rights or must approve use.",
  },
] as const;

export const COMMUNITY_AUTH_OPTIONS = [
  { value: "not_applicable", label: "Not applicable to this work" },
  { value: "documented", label: "Community authorisation documented and can be supplied" },
  { value: "pending", label: "Authorisation being sought from community elders or custodians" },
  { value: "unavailable", label: "I cannot obtain community authorisation" },
] as const;

export const COUNTRIES = [
  "Ghana",
  "Nigeria",
  "Côte d'Ivoire",
  "Togo",
  "Burkina Faso",
  "United Kingdom",
  "United States",
  "Canada",
  "Germany",
  "Netherlands",
  "South Africa",
  "Other",
];

export const NAV_LINKS = [
  { href: "/#building", label: "What we are building" },
  { href: "/#contribute", label: "Contribute" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];
