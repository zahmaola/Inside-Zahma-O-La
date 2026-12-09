import { TableSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function PortalExportLoading() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-4 w-48" />
      <TableSkeleton rows={5} />
    </div>
  );
}
