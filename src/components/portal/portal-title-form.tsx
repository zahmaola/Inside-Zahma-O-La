"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOwnTitle } from "@/app/actions/portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toastResult } from "@/lib/toast";

export function PortalTitleForm({ jobTitle }: { jobTitle?: string | null }) {
  const [title, setTitle] = useState(jobTitle ?? "");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const result = await updateOwnTitle({ job_title: title });
          toastResult(result, "Updated");
          router.refresh();
        });
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="job_title">Title / designation</Label>
        <Input
          id="job_title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. QA tester"
          maxLength={80}
        />
      </div>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Saving…" : "Save title"}
      </Button>
    </form>
  );
}
