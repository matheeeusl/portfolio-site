"use client";

import { useEffect, useState } from "react";
import { melissaClickTarget } from "@/lib/analytics/clickTarget";

interface CopyEmailButtonProps {
  email: string;
  /** The button's name for screen readers: it shows only an icon. */
  copy: string;
  /** Said for two seconds after copying. */
  copied: string;
}

/** Copies her email to the clipboard, for visitors without a mail app. */
export const CopyEmailButton = ({
  email,
  copy,
  copied,
}: CopyEmailButtonProps) => {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(false), 2000);
    return () => clearTimeout(timer);
  }, [done]);

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setDone(true);
    } catch {
      // No clipboard access: the mailto link is still there.
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={copy}
        title={copy}
        data-copied={done || undefined}
        data-click-target={melissaClickTarget.contact("email-copy")}
        className="text-mel-muted hover:text-mel-accent data-copied:text-mel-accent focus-visible:outline-mel-accent -my-2 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded focus-visible:outline-2"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {done ? (
            <path d="M20 6 9 17l-5-5" />
          ) : (
            <>
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </>
          )}
        </svg>
      </button>
      <span role="status" className="sr-only">
        {done ? copied : ""}
      </span>
    </>
  );
};
