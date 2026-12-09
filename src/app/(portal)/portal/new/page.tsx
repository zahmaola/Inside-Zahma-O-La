import { listEmployees } from "@/lib/data/employees";
import { requireEmployee } from "@/lib/auth";
import { PortalIssueForm } from "@/components/portal/portal-issue-form";

export default async function PortalNewIssuePage() {
  const { employee } = await requireEmployee();
  const isShared = employee.full_name === "All Employees";
  const employees = isShared
    ? (await listEmployees()).filter((e) => e.status === "active")
    : [employee];

  return (
    <div className="space-y-4">
      <h2 className="text-base font-medium text-white">New issue</h2>
      <PortalIssueForm
        employees={employees}
        defaultEmployeeId={employee.id}
        showReporterPicker={isShared}
      />
    </div>
  );
}
