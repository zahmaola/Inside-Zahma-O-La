import Link from "next/link";
import { listFeedbackForExport } from "@/lib/data/feedback";
import { IssuesExportDocument } from "@/components/feedback/issues-export-document";
import { PrintExportButton } from "@/components/feedback/print-export-button";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default async function FeedbackExportPage() {
  const issues = await listFeedbackForExport();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button variant="ghost" size="sm" asChild className="gap-2">
          <Link href="/feedback">
            <ArrowLeft className="h-4 w-4" />
            Back to feedback
          </Link>
        </Button>
        <PrintExportButton />
      </div>
      <IssuesExportDocument issues={issues} title="All issues export" />
    </div>
  );
}
