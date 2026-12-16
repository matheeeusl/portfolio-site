import { render, screen, act, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { CopyEmailButton } from "./CopyEmailButton";

const labels = { copy: "Copy email", copied: "Copied!" };

describe("CopyEmailButton", () => {
  const writeText = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    writeText.mockReset().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("copies the email and is tracked as contact:email-copy", async () => {
    render(<CopyEmailButton email="ana@example.com" {...labels} />);

    const button = screen.getByRole("button", { name: "Copy email" });
    expect(button).toHaveAttribute("data-click-target", "contact:email-copy");
    await act(async () => fireEvent.click(button));

    expect(writeText).toHaveBeenCalledWith("ana@example.com");
  });

  it("is an icon button, named for screen readers, that keeps the row's height", () => {
    render(<CopyEmailButton email="ana@example.com" {...labels} />);

    const button = screen.getByRole("button", { name: "Copy email" });
    expect(button).toHaveTextContent("");
    expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    // A 36px target pulled into the line's height, so the email stays level with its label.
    expect(button).toHaveClass("size-9", "-my-2");
  });

  it("says Copied for two seconds, announced politely, with a check mark", async () => {
    render(<CopyEmailButton email="ana@example.com" {...labels} />);

    const button = screen.getByRole("button", { name: "Copy email" });
    await act(async () => fireEvent.click(button));
    expect(screen.getByRole("status")).toHaveTextContent("Copied!");
    expect(button).toHaveAttribute("data-copied", "true");

    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole("status")).toHaveTextContent("");
    expect(button).not.toHaveAttribute("data-copied");
    expect(
      screen.getByRole("button", { name: "Copy email" }),
    ).toBeInTheDocument();
  });

  it("stays quiet when the browser refuses to copy", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    render(<CopyEmailButton email="ana@example.com" {...labels} />);

    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: "Copy email" })),
    );
    expect(screen.getByRole("status")).toHaveTextContent("");
  });
});
