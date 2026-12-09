import { Skeleton } from "@/components/ui/skeleton";

export default function PortalIssueLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-9 w-[80%] max-w-md" />
      <div className="space-y-4 border-b border-white/5 pb-6">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-20 w-full" />
      </div>
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
}
