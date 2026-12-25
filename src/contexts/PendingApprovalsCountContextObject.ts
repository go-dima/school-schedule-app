import { createContext } from "react";

export interface PendingApprovalsCountContextValue {
  count: number;
  setCount: (count: number) => void;
}

// The default (no provider: stories, page tests) reads 0 and ignores updates.
export const PendingApprovalsCountContext =
  createContext<PendingApprovalsCountContextValue>({
    count: 0,
    setCount: () => {},
  });
