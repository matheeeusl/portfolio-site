import { fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const navigation = vi.hoisted(() => ({ pathname: "/en" }));
vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

// Each test is a fresh page load: the Visit id lives in module state.
async function loadAnalytics() {
  vi.resetModules();
  return (await import("./Analytics")).Analytics;
}

function created(visitId: string) {
  return new Response(JSON.stringify({ visitId }), { status: 201 });
}

function sentBodies() {
  return vi.mocked(fetch).mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
}

describe("Analytics", () => {
  beforeEach(() => {
    navigation.pathname = "/en";
    window.history.replaceState(null, "", "/en?ref=linkedin-post");
    vi.spyOn(document, "referrer", "get").mockReturnValue("https://www.linkedin.com/");
    vi.stubGlobal("fetch", vi.fn(async () => created("visit-1")));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sends later Page Views with the Visit id the server gave, and no ref or referrer", async () => {
    const Analytics = await loadAnalytics();
    const { rerender } = render(<Analytics />);
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

    navigation.pathname = "/pt-BR";
    rerender(<Analytics />);

    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    expect(sentBodies()[1]).toEqual({ path: "/pt-BR", visitId: "visit-1" });
  });

  it("waits for the first Page View's answer before sending the next", async () => {
    let answerFirst: (response: Response) => void = () => {};
    vi.mocked(fetch).mockImplementationOnce(
      () => new Promise<Response>((resolve) => (answerFirst = resolve)),
    );
    const Analytics = await loadAnalytics();
    const { rerender } = render(<Analytics />);
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

    navigation.pathname = "/pt-BR";
    rerender(<Analytics />);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(fetch).toHaveBeenCalledTimes(1);

    answerFirst(created("visit-1"));
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    expect(sentBodies()[1]).toEqual({ path: "/pt-BR", visitId: "visit-1" });
  });

  it("sends the next view as a first view when no Visit was given (bot or cap)", async () => {
    vi.mocked(fetch).mockImplementationOnce(async () => new Response(null, { status: 204 }));
    const Analytics = await loadAnalytics();
    const { rerender } = render(<Analytics />);
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

    navigation.pathname = "/pt-BR";
    rerender(<Analytics />);

    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    expect(sentBodies()[1]).toEqual({
      path: "/pt-BR",
      ref: "linkedin-post",
      referrer: "https://www.linkedin.com/",
    });
  });

  it("forgets a Visit id the server rejects, so the next view starts a new Visit", async () => {
    const Analytics = await loadAnalytics();
    const { rerender } = render(<Analytics />);
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

    vi.mocked(fetch).mockImplementationOnce(
      async () => new Response(JSON.stringify({ error: "unknown-visit" }), { status: 400 }),
    );
    navigation.pathname = "/pt-BR";
    rerender(<Analytics />);
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));

    navigation.pathname = "/en";
    rerender(<Analytics />);
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));
    expect(sentBodies()[2]).toEqual({
      path: "/en",
      ref: "linkedin-post",
      referrer: "https://www.linkedin.com/",
    });
  });

  it("stays silent when recording fails, and keeps recording later views", async () => {
    vi.mocked(fetch).mockImplementationOnce(async () => {
      throw new TypeError("Failed to fetch");
    });
    const Analytics = await loadAnalytics();
    const { rerender } = render(<Analytics />);
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

    navigation.pathname = "/pt-BR";
    rerender(<Analytics />);

    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  });

  it("renders nothing", async () => {
    const Analytics = await loadAnalytics();

    const { container } = render(<Analytics />);

    expect(container).toBeEmptyDOMElement();
  });

  it("sends the first Page View with its ref and referrer, and no Visit id", async () => {
    const Analytics = await loadAnalytics();

    render(<Analytics />);

    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    expect(fetch).toHaveBeenCalledWith("/api/analytics", expect.objectContaining({ method: "POST" }));
    expect(sentBodies()).toEqual([
      { path: "/en", ref: "linkedin-post", referrer: "https://www.linkedin.com/" },
    ]);
  });

  describe("Clicks", () => {
    function Page({ Analytics }: { Analytics: () => null }) {
      return (
        <>
          <Analytics />
          <a href="#projects" data-click-target="section:projects">
            <span>Projects</span>
          </a>
          <button type="button">Theme</button>
        </>
      );
    }

    function clickBodies() {
      return vi
        .mocked(fetch)
        .mock.calls.filter(([url]) => url === "/api/analytics/click")
        .map(([, init]) => JSON.parse(String(init?.body)));
    }

    it("sends a click inside a marked element with its Click Target and the Visit id", async () => {
      const Analytics = await loadAnalytics();
      render(<Page Analytics={Analytics} />);
      await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

      fireEvent.click(screen.getByText("Projects"));

      await vi.waitFor(() => expect(clickBodies()).toEqual([{ visitId: "visit-1", target: "section:projects" }]));
      expect(fetch).toHaveBeenLastCalledWith(
        "/api/analytics/click",
        expect.objectContaining({ method: "POST", keepalive: true }),
      );
    });

    it("sends nothing for an element that isn't marked", async () => {
      const Analytics = await loadAnalytics();
      render(<Page Analytics={Analytics} />);
      await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

      fireEvent.click(screen.getByText("Theme"));
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(clickBodies()).toEqual([]);
    });

    it("counts a middle-click (open in a new tab) but not a right-click", async () => {
      const Analytics = await loadAnalytics();
      render(<Page Analytics={Analytics} />);
      await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

      fireEvent(screen.getByText("Projects"), new MouseEvent("auxclick", { bubbles: true, button: 2 }));
      fireEvent(screen.getByText("Projects"), new MouseEvent("auxclick", { bubbles: true, button: 1 }));

      await vi.waitFor(() => expect(clickBodies()).toHaveLength(1));
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(clickBodies()).toHaveLength(1);
    });

    it("waits for the first Page View's Visit id before sending a quick click", async () => {
      let answerFirst: (response: Response) => void = () => {};
      vi.mocked(fetch).mockImplementationOnce(
        () => new Promise<Response>((resolve) => (answerFirst = resolve)),
      );
      const Analytics = await loadAnalytics();
      render(<Page Analytics={Analytics} />);
      await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

      fireEvent.click(screen.getByText("Projects"));
      answerFirst(created("visit-1"));

      await vi.waitFor(() => expect(clickBodies()).toEqual([{ visitId: "visit-1", target: "section:projects" }]));
    });

    it("sends no Click when there is no Visit (bot or cap)", async () => {
      vi.mocked(fetch).mockImplementationOnce(async () => new Response(null, { status: 204 }));
      const Analytics = await loadAnalytics();
      render(<Page Analytics={Analytics} />);
      await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

      fireEvent.click(screen.getByText("Projects"));
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(clickBodies()).toEqual([]);
    });

    it("forgets a Visit id the server rejects on a Click, so the next view starts a new Visit", async () => {
      const Analytics = await loadAnalytics();
      const { rerender } = render(<Page Analytics={Analytics} />);
      await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

      vi.mocked(fetch).mockImplementationOnce(
        async () => new Response(JSON.stringify({ error: "unknown-visit" }), { status: 400 }),
      );
      fireEvent.click(screen.getByText("Projects"));
      await vi.waitFor(() => expect(clickBodies()).toHaveLength(1));

      navigation.pathname = "/pt-BR";
      rerender(<Page Analytics={Analytics} />);
      await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));
      expect(sentBodies()[2]).toEqual({
        path: "/pt-BR",
        ref: "linkedin-post",
        referrer: "https://www.linkedin.com/",
      });
    });
  });
});
