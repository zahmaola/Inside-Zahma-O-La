import { requireEmployee } from "@/lib/auth";
import { PortalIssueForm } from "@/components/portal/portal-issue-form";

export default async function PortalNewIssuePage() {
  const { employee } = await requireEmployee();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-medium text-white">New feedback</h2>
        <p className="mt-1 text-xs text-zinc-500">Filed as {employee.full_name}</p>
      </div>
      <PortalIssueForm
        employees={[employee]}
        defaultEmployeeId={employee.id}
        showReporterPicker={false}
      />
    </div>
  );
}
