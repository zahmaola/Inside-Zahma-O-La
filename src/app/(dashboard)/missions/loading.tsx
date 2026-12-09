import { TableSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function MissionsLoading() {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-10 w-52" />
      </div>
      <TableSkeleton rows={6} />
    </div>
  );
}
