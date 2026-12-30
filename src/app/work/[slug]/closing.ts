// An illustrative state machine. No wallet, signatures or network requests.
export const reviewers = ["Title", "Survey", "Septic"] as const;
type Reviewer = (typeof reviewers)[number];
type Closing = { approved: Reviewer[] } & (
  | { phase: "funded" | "held" | "released" }
  | { phase: "refunded"; receipt: "missing" | "recovered" }
);
export type Action = Reviewer | "hold" | "release" | "refund" | "check" | "reset";
export const initial: Closing = { phase: "funded", approved: [] };

export function advance(state: Closing, action: Action): Closing {
  if (action === "reset") return initial;
  // The payment settled before the crash. Only the local record can change.
  if (action === "check")
    return state.phase === "refunded" && state.receipt === "missing"
      ? { ...state, receipt: "recovered" }
      : state;
  if (action === "refund" && state.phase === "held")
    return { ...state, phase: "refunded", receipt: "missing" };
  if (state.phase !== "funded") return state;
  if (action === "hold") return { ...state, phase: "held" };
  if (action === "release")
    return reviewers.every((r) => state.approved.includes(r))
      ? { ...state, phase: "released" }
      : state;
  if (action === "refund" || state.approved.includes(action)) return state;
  return { ...state, approved: [...state.approved, action] };
}
