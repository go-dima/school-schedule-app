import React, { useEffect, useMemo, useState } from "react";
import { usersApi } from "@/services/api";
import { useAuth } from "./AuthContext";
import { PendingApprovalsCountContext } from "./PendingApprovalsCountContextObject";

// The number of signups waiting for approval, shown by the sidebar item and
// the page title. Fetched once when the user may approve signups (and again
// for another user), never polled: the Pending Approvals page pushes the
// length of every list it loads through `setCount`.
export const PendingApprovalsCountProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const { user, permissions } = useAuth();
  const canApproveSignups = permissions.canApproveSignups;
  const userId = user?.id;
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!canApproveSignups) {
      setCount(0);
      return;
    }
    let active = true;
    (async () => {
      try {
        const data = await usersApi.getPendingApprovalsWithUsers();
        if (active) setCount(data.length);
      } catch (error) {
        console.error("Error fetching pending approvals count:", error);
        if (active) setCount(0);
      }
    })();
    return () => {
      active = false;
    };
  }, [canApproveSignups, userId]);

  const value = useMemo(() => ({ count, setCount }), [count]);
  return (
    <PendingApprovalsCountContext.Provider value={value}>
      {children}
    </PendingApprovalsCountContext.Provider>
  );
};
