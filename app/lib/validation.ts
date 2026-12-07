import { ACCEPTED_EXTENSIONS, ACCEPTED_MIME, MAX_FILE_SIZE_MB } from "./types";

export function validateFile(file: File): string | null {
  const ext = "." + (file.name.split(".").pop() || "").toLowerCase();
  const isScreenplay = ext === ".fountain" || ext === ".md";
  if (!ACCEPTED_EXTENSIONS.includes(ext) && !ACCEPTED_MIME.includes(file.type) && !isScreenplay) {
    return `"${file.name}" — file type not accepted. Use PDF, DOCX, TXT, MP3, WAV, MP4/MOV, or screenplay (.fountain/.md).`;
  }
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    return `"${file.name}" exceeds the ${MAX_FILE_SIZE_MB} MB limit.`;
  }
  if (file.size === 0) return `"${file.name}" is empty.`;
  return null;
}

export function isSensitiveContentType(contentType: string) {
  return ["Folktale or traditional narrative", "Oral history", "Cultural documentation"].includes(contentType);
}
