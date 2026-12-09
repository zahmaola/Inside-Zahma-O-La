import { createClient } from "@/lib/supabase/client";

export const MAX_ATTACHMENT_BYTES = 50 * 1024 * 1024;

export type UploadProgress = {
  percent: number;
  label: string;
};

function storageObjectUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) throw new Error("Supabase URL is missing.");
  return `${base}/storage/v1/object/feedback-attachments/${path}`;
}

function uploadFileWithXhr(
  path: string,
  file: File,
  accessToken: string,
  onProgress?: (percent: number) => void,
): Promise<void> {
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!anonKey) throw new Error("Supabase anon key is missing.");

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", storageObjectUrl(path));
    xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
    xhr.setRequestHeader("apikey", anonKey);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.setRequestHeader(
      "Content-Type",
      file.type || "application/octet-stream",
    );

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || !onProgress) return;
      onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
        return;
      }
      let message = `Upload failed (${xhr.status})`;
      try {
        const parsed = JSON.parse(xhr.responseText) as { message?: string; error?: string };
        message = parsed.message || parsed.error || message;
      } catch {
        if (xhr.responseText) message = xhr.responseText.slice(0, 180);
      }
      reject(new Error(message));
    };

    xhr.onerror = () => reject(new Error("Network error while uploading."));
    xhr.onabort = () => reject(new Error("Upload cancelled."));
    xhr.send(file);
  });
}

/** Direct browser upload with real percent progress, then DB row insert. */
export async function uploadFeedbackMedia(options: {
  feedbackId: string;
  file: File;
  fileName?: string;
  onProgress?: (progress: UploadProgress) => void;
}) {
  const { feedbackId, file, fileName, onProgress } = options;
  const name = fileName ?? file.name;

  if (file.size <= 0) throw new Error("Choose a file to upload.");
  if (file.size > MAX_ATTACHMENT_BYTES) {
    throw new Error("File must be under 50MB.");
  }

  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error("Not signed in.");

  const ext = name.split(".").pop()?.toLowerCase() || "bin";
  const path = `${feedbackId}/${crypto.randomUUID()}.${ext}`;

  onProgress?.({ percent: 0, label: `Uploading ${name}` });

  await uploadFileWithXhr(path, file, session.access_token, (percent) => {
    onProgress?.({ percent, label: `Uploading ${name}` });
  });

  onProgress?.({ percent: 100, label: "Saving…" });

  const { error } = await supabase.from("feedback_attachments").insert({
    feedback_id: feedbackId,
    storage_path: path,
    file_name: name,
    mime_type: file.type || null,
    size_bytes: file.size,
  });

  if (error) throw new Error(error.message);
}
