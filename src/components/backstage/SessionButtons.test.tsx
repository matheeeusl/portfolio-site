import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

const { signIn, signOut } = vi.hoisted(() => ({ signIn: vi.fn(), signOut: vi.fn() }));
vi.mock("@/auth", () => ({ signIn, signOut }));

import { SignInButton, SignOutButton } from "./SessionButtons";

describe("SignInButton", () => {
  beforeEach(() => signIn.mockReset());

  it("signs in with GitHub and comes back to Backstage", async () => {
    render(<SignInButton />);

    await userEvent.click(screen.getByRole("button", { name: "Sign in with GitHub" }));

    await waitFor(() => expect(signIn).toHaveBeenCalledWith("github", { redirectTo: "/backstage" }));
  });
});

describe("SignOutButton", () => {
  beforeEach(() => signOut.mockReset());

  it("signs out and goes back to the site", async () => {
    render(<SignOutButton />);

    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(signOut).toHaveBeenCalledWith({ redirectTo: "/" }));
  });
});
