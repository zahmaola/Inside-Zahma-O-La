import { Skeleton } from "@/components/ui/skeleton";

export default function PortalFeedbackDetailLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-9 w-[80%] max-w-md" />
      <Skeleton className="h-40 w-full rounded-xl" />
    </div>
  );
}
