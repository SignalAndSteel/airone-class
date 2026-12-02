"use client";

import { Spinner } from "@heroui/react";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, ApiError, type Staff } from "@/lib/api";

const SessionContext = createContext<Staff | null>(null);

/** The signed-in staff member. Only usable inside <RequireStaff>. */
export function useStaff(): Staff {
  const staff = useContext(SessionContext);
  if (!staff) throw new Error("useStaff must be used inside RequireStaff");
  return staff;
}

/**
 * Gate for every admin page. Asks the API who is signed in; anyone who isn't staff
 * (signed out, or a customer) is sent to the sign-in page.
 */
export function RequireStaff({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [staff, setStaff] = useState<Staff | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Staff>("/admin/me")
      .then(setStaff)
      .catch((e: unknown) => {
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
          const reason = e.status === 403 ? "&reason=not-staff" : "";
          router.replace(`/sign-in?next=${encodeURIComponent(pathname)}${reason}`);
        } else {
          setError(e instanceof Error ? e.message : String(e));
        }
      });
  }, [router, pathname]);

  if (error) {
    return <div className="flex min-h-screen items-center justify-center p-6 text-center text-smoke">{error}</div>;
  }
  if (!staff) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="sm" />
      </div>
    );
  }
  return <SessionContext value={staff}>{children}</SessionContext>;
}
