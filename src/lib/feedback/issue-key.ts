/** Short display id for issue headers (Linear-style). */
export function issueKey(id: string) {
  const compact = id.replace(/-/g, "").slice(0, 4).toUpperCase();
  return `IZ-${compact}`;
}

export function isImageMime(mime: string | null | undefined, fileName?: string | null) {
  if (mime?.startsWith("image/")) return true;
  const name = (fileName ?? "").toLowerCase();
  return /\.(png|jpe?g|gif|webp|heic|bmp)$/.test(name);
}

export function isVideoMime(mime: string | null | undefined, fileName?: string | null) {
  if (mime?.startsWith("video/")) return true;
  const name = (fileName ?? "").toLowerCase();
  return /\.(mp4|webm|mov|m4v|ogg)$/.test(name);
}

export function attachmentSectionLabel(fileName: string | null | undefined) {
  const name = (fileName ?? "").toLowerCase();
  if (name.startsWith("evidence-before")) return "Evidence Before Fix";
  if (name.startsWith("expected-fix")) return "Expected Results Fix";
  return "Attachment";
}
