"use client";
import { useEffect, useReducer, useRef, type MouseEvent } from "react";
import { advance, initial, reviewers, type Action } from "./closing";

export function Escrow() {
  const [state, dispatch] = useReducer(advance, initial);
  const count = state.approved.length;
  const ready = count === reviewers.length;
  const refunded = state.phase === "refunded";
  const released = state.phase === "released";
  const missing = refunded && state.receipt === "missing";
  const panel = useRef<HTMLElement>(null);
  const moveFocus = useRef(false);

  function act(event: MouseEvent<HTMLButtonElement>, action: Action) {
    // The recovery button becomes “Run again” under the pointer.
    if (event.detail > 1 && action === "reset") return;
    moveFocus.current = event.detail === 0;
    dispatch(action);
  }

  // A keyboard activation disables or replaces its own button.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    const next = state.phase !== "funded" || ready
      ? ".actions button:last-child"
      : ".checks button:enabled";
    panel.current?.querySelector<HTMLButtonElement>(next)?.focus();
  }, [state, ready]);

  const status = {
    funded: ready
      ? "All three reviews cleared. The seller can be paid."
      : count
        ? count + " of 3 approved. Payment is still locked."
        : "25 test USDC in escrow. Place a hold to try refund recovery or approve all three checks to pay the seller.",
    held: "Payment blocked. Only the buyer can request a refund.",
    released: "The seller received 25 test USDC. The deal is closed.",
    refunded: missing
      ? "The buyer got all 25 test USDC back. The script crashed before saving the receipt."
      : "Receipt recovered. One refund, 25 test USDC. Checking the history didn’t move any money.",
  };
  return (
    <section
      className="closing"
      ref={panel}
      aria-label="Escrow simulation"
      data-phase={state.phase}
      data-receipt={refunded ? state.receipt : undefined}
    >
      <div className="closing-head">
        <h2>Escrow simulation</h2>
        <button
          type="button"
          onClick={(event) => act(event, "reset")}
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
      {refunded ? (
        <dl className="receipt">
          <div><dt>Refund on chain</dt><dd>Confirmed</dd></div>
          <div><dt>Local receipt</dt><dd>{missing ? "Missing" : "Recovered"}</dd></div>
        </dl>
      ) : (
        <div className="checks" role="group" aria-label="Reviewer approvals">
          {reviewers.map((name) => {
            const approved = state.approved.includes(name);
            return (
              <button
                type="button"
                key={name}
                disabled={state.phase !== "funded" || approved}
                aria-pressed={approved}
                onClick={(event) => act(event, name)}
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
      )}
      <p role="status" aria-atomic="true">{status[state.phase]}</p>
      {state.phase === "funded" && (
        <div className="actions">
          <button type="button" onClick={(event) => act(event, "hold")}>
            Place hold
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={(event) => act(event, "release")}
          >
            Pay seller
          </button>
        </div>
      )}
      {state.phase === "held" && (
        <div className="actions">
          <button type="button" onClick={(event) => act(event, "refund")}>
            Refund buyer
          </button>
        </div>
      )}
      {(released || refunded) && (
        <div className="actions">
          <button type="button" onClick={(event) => act(event, missing ? "check" : "reset")}>
            {missing ? "Check transaction history" : "Run again"}
          </button>
        </div>
      )}
    </section>
  );
}
