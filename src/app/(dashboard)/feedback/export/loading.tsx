import { TableSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function FeedbackExportLoading() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-8 w-40" />
      <TableSkeleton rows={6} />
    </div>
  );
}
