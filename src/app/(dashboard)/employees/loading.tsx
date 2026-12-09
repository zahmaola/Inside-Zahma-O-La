import { TableSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function EmployeesLoading() {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-10 w-48" />
      </div>
      <TableSkeleton rows={8} />
    </div>
  );
}
