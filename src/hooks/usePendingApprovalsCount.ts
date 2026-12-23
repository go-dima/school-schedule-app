import { useContext } from "react";
import { PendingApprovalsCountContext } from "../contexts/PendingApprovalsCountContextObject";

// The shared pending-approvals count and its setter (see
// PendingApprovalsCountProvider).
export function usePendingApprovalsCount() {
  return useContext(PendingApprovalsCountContext);
}
