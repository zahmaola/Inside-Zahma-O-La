"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UploadProgressBar } from "@/components/ui/upload-progress";
import { uploadFeedbackMedia } from "@/lib/supabase/upload-with-progress";

export function FeedbackAttachmentForm({ feedbackId }: { feedbackId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [percent, setPercent] = useState(0);
  const [stepLabel, setStepLabel] = useState("");
  const router = useRouter();

  return (
    <>
      <UploadProgressBar
        open={uploading}
        label="Uploading media"
        percent={percent}
        stepLabel={stepLabel}
      />
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const file = new FormData(form).get("file");
          if (!(file instanceof File) || file.size === 0) {
            setError("Choose a photo or video.");
            return;
          }

          setError(null);
          setSuccess(false);
          setUploading(true);
          setPercent(0);
          setStepLabel(file.name);

          void (async () => {
            try {
              await uploadFeedbackMedia({
                feedbackId,
                file,
                onProgress: ({ percent: p, label }) => {
                  setPercent(p);
                  setStepLabel(label);
                },
              });
              setSuccess(true);
              form.reset();
              router.refresh();
            } catch (err) {
              setError(err instanceof Error ? err.message : "Upload failed.");
            } finally {
              setUploading(false);
            }
          })();
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="file">Photo / video</Label>
          <Input
            id="file"
            name="file"
            type="file"
            accept="image/*,video/*,.pdf"
            required
            disabled={uploading}
          />
        </div>
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
        {success ? (
          <p className="text-sm text-emerald-300">Uploaded.</p>
        ) : null}
        <Button type="submit" variant="secondary" disabled={uploading}>
          {uploading ? `Uploading ${percent}%` : "Upload"}
        </Button>
      </form>
    </>
  );
}
