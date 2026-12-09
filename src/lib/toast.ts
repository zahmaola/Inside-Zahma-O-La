import { toast } from "sonner";

export function toastOk(message = "Done") {
  toast.success(message);
}

export function toastFail(message = "Failed to update") {
  toast.error(message);
}

export function toastResult(
  result: { error?: string } | null | undefined,
  ok = "Updated",
) {
  if (result?.error) {
    toast.error(result.error);
    return false;
  }
  toast.success(ok);
  return true;
}
