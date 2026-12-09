"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateOwnAvatar } from "@/app/actions/portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UploadProgressBar } from "@/components/ui/upload-progress";
import { toastFail, toastOk } from "@/lib/toast";

export function PortalAvatarForm() {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [percent, setPercent] = useState(0);
  const router = useRouter();

  return (
    <>
      <UploadProgressBar
        open={busy}
        label="Updating photo"
        percent={percent}
        stepLabel="Uploading avatar"
      />
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fd = new FormData(form);
          setError(null);
          setBusy(true);
          setPercent(15);
          void (async () => {
            try {
              setPercent(55);
              const result = await updateOwnAvatar(fd);
              if (result.error) {
                setError(result.error);
                toastFail(result.error);
                return;
              }
              setPercent(100);
              toastOk("Updated");
              form.reset();
              router.refresh();
            } finally {
              setBusy(false);
            }
          })();
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="avatar">New photo</Label>
          <Input
            id="avatar"
            name="avatar"
            type="file"
            accept="image/*"
            required
            disabled={busy}
          />
        </div>
        {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Uploading…" : "Change photo"}
        </Button>
      </form>
    </>
  );
}
