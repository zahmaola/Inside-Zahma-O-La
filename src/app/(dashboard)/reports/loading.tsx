import { TableSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function ReportsLoading() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-10 w-40" />
      <TableSkeleton rows={5} />
    </div>
  );
}
