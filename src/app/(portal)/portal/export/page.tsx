import { listFeedbackForExport } from "@/lib/data/feedback";
import { IssuesExportDocument } from "@/components/feedback/issues-export-document";
import { PrintExportButton } from "@/components/feedback/print-export-button";

export default async function PortalExportPage() {
  const issues = await listFeedbackForExport();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <div>
          <h2 className="text-base font-medium text-white">Export</h2>
          <p className="mt-1 text-xs text-zinc-500">
            {issues.length} issues with media · print to PDF
          </p>
        </div>
        <PrintExportButton />
      </div>
      <IssuesExportDocument issues={issues} title="All issues export" />
    </div>
  );
}
