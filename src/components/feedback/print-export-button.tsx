"use client";

import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { toastOk } from "@/lib/toast";

export function PrintExportButton() {
  return (
    <Button
      type="button"
      variant="secondary"
      className="gap-2 print:hidden"
      onClick={() => {
        toastOk("Downloaded");
        window.print();
      }}
    >
      <Printer className="h-4 w-4" />
      Print / Save PDF
    </Button>
  );
}
