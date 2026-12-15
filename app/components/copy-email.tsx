"use client";

import { useState } from "react";
import { EMAIL } from "../data/links";

/** A mailto link that also copies the address, for people without a mail app. */
export function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <span className="flex gap-x-3">
      <a
        href={`mailto:${EMAIL}`}
        onClick={() => {
          // clipboard can be blocked; the mailto link still works
          navigator.clipboard?.writeText(EMAIL).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }, () => {});
        }}
      >
        {EMAIL}
      </a>
      <span aria-live="polite" className="opacity-55">
        {copied ? "copied" : ""}
      </span>
    </span>
  );
}
