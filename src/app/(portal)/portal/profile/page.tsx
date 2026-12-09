import { requireEmployee } from "@/lib/auth";
import { PortalAvatarForm } from "@/components/portal/portal-avatar-form";

export default async function PortalProfilePage() {
  const { employee } = await requireEmployee();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-medium text-white">Profile</h2>
        <p className="mt-1 text-xs text-zinc-500">Update your photo</p>
      </div>

      <div className="flex items-center gap-3">
        {employee.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={employee.avatar_url}
            alt=""
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-lg text-zinc-300">
            {employee.full_name.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div>
          <p className="text-sm font-medium text-white">{employee.full_name}</p>
          <p className="text-xs text-zinc-500">{employee.email ?? employee.job_title ?? "Tester"}</p>
        </div>
      </div>

      <PortalAvatarForm />
    </div>
  );
}
