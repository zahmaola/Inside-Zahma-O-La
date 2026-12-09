import { Skeleton } from "@/components/ui/skeleton";

export default function PortalNewLoading() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-5 w-28" />
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-9 w-full" />
        </div>
      ))}
    </div>
  );
}
