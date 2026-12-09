import { Skeleton } from "@/components/ui/skeleton";

export default function PortalProfileLoading() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-5 w-24" />
      <div className="flex items-center gap-3">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-40" />
        </div>
      </div>
      <Skeleton className="h-9 w-full" />
    </div>
  );
}
