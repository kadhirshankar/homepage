"use client";
import { useReducer } from "react";
import { advance, initial, reviewers } from "./closing";

export function Escrow() {
  const [state, dispatch] = useReducer(advance, initial);
  const count = state.approved.length;
  const ready = count === reviewers.length;
  const refunded = state.phase === "refunded";
  const released = state.phase === "released";
  const status = {
    funded: ready
      ? "All three reviews cleared. The seller can be paid."
      : count
        ? count + " of 3 approved. Payment is still locked."
        : "25 test USDC in escrow. Approve all three checks or place a hold.",
    held: "Payment blocked. Only the buyer can request a refund.",
    released: "The seller received 25 test USDC. The deal is closed.",
    refunded: "The buyer got all 25 test USDC back. The deal is closed.",
  };
  return (
    <section className="closing" aria-label="Escrow simulation">
      <div className="closing-head">
        <h2>Escrow simulation</h2>
        <button
          type="button"
          onClick={() => dispatch("reset")}
          disabled={state === initial}
        >
          Reset
        </button>
      </div>
      <dl className="balances" aria-label="Simulated balances in test USDC">
        <div><dt>Buyer</dt><dd>{refunded ? 25 : 0}</dd></div>
        <div><dt>Escrow</dt><dd>{released || refunded ? 0 : 25}</dd></div>
        <div><dt>Seller</dt><dd>{released ? 25 : 0}</dd></div>
      </dl>
      <div className="checks" role="group" aria-label="Reviewer approvals">
        {reviewers.map((name) => {
          const approved = state.approved.includes(name);
          return (
            <button
              type="button"
              key={name}
              disabled={state.phase !== "funded" || approved}
              aria-pressed={approved}
              onClick={() => dispatch(name)}
            >
              <svg
                viewBox="0 0 20 20"
                width="17"
                height="17"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              >
                <circle cx="10" cy="10" r="8" />
                {approved && <path d="m6 10 3 3 5-6" />}
              </svg>
              {name}
            </button>
          );
        })}
      </div>
      <p role="status">{status[state.phase]}</p>
      {state.phase === "funded" && (
        <div className="actions">
          <button type="button" onClick={() => dispatch("hold")}>
            Place hold
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={() => dispatch("release")}
          >
            Pay seller
          </button>
        </div>
      )}
      {state.phase === "held" && (
        <div className="actions">
          <button type="button" onClick={() => dispatch("refund")}>
            Refund buyer
          </button>
        </div>
      )}
      {(state.phase === "released" || state.phase === "refunded") && (
        <div className="actions">
          <button type="button" onClick={() => dispatch("reset")}>
            Try again
          </button>
        </div>
      )}
    </section>
  );
}
