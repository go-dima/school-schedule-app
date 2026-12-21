import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
  const [count, setCountState] = useState(0);
  // Set once the page pushes a count: the page's list is newer than this
  // fetch, so a late result of the fetch must not overwrite it.
  const pushed = useRef(false);
  const setCount = useCallback((next: number) => {
    pushed.current = true;
    setCountState(next);
  }, []);

  useEffect(() => {
    pushed.current = false;
    if (!canApproveSignups) {
      setCountState(0);
      return;
    }
    let active = true;
    (async () => {
      try {
        const data = await usersApi.getPendingApprovalsWithUsers();
        if (active && !pushed.current) setCountState(data.length);
      } catch (error) {
        console.error("Error fetching pending approvals count:", error);
        if (active && !pushed.current) setCountState(0);
      }
    })();
    return () => {
      active = false;
    };
  }, [canApproveSignups, userId]);

  const value = useMemo(() => ({ count, setCount }), [count, setCount]);
  return (
    <PendingApprovalsCountContext.Provider value={value}>
      {children}
    </PendingApprovalsCountContext.Provider>
  );
};
