"use client";

import { useEffect, useState } from "react";
import { melissaClickTarget } from "@/lib/analytics/clickTarget";

interface CopyEmailButtonProps {
  email: string;
  /** The button's label. */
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
        data-click-target={melissaClickTarget.contact("email-copy")}
        className="border-mel-line text-mel-soft hover:text-mel-text focus-visible:outline-mel-accent font-mel-mono inline-flex min-h-11 cursor-pointer items-center rounded px-2 text-xs underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {copy}
      </button>
      <span role="status" className="text-mel-accent font-mel-mono text-xs">
        {done ? copied : ""}
      </span>
    </>
  );
};
