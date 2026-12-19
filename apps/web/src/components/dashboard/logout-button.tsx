"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="ghost"
      size="sm"
      className={className}
      loading={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await api.post("/auth/logout");
        } finally {
          router.push("/masuk");
          router.refresh();
        }
      }}
    >
      Keluar
    </Button>
  );
}
