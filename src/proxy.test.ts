// @vitest-environment node
import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

function get(path: string) {
  return proxy(new NextRequest(new URL(path, "https://example.com")));
}

describe("proxy", () => {
  it.each([
    ["/", 307, "/matheus/pt-BR"],
    ["/matheus", 307, "/matheus/pt-BR"],
    ["/en", 308, "/matheus/en"],
    ["/pt-br", 308, "/matheus/pt-BR"],
    ["/Matheus/PT-br", 308, "/matheus/pt-BR"],
    ["/melissa", 307, "/melissa/pt-BR"],
    ["/mel", 307, "/melissa/pt-BR"],
    ["/mel/es", 308, "/melissa/es"],
  ])("redirects %s with %i to %s", (path, status, target) => {
    const response = get(path);

    expect(response.status).toBe(status);
    expect(response.headers.get("location")).toBe(`https://example.com${target}`);
  });

  it("keeps the query string", () => {
    const response = get("/en?ref=linkedin-post&x=1");

    expect(response.headers.get("location")).toBe(
      "https://example.com/matheus/en?ref=linkedin-post&x=1",
    );
  });

  it("keeps the query string through the alias", () => {
    const response = get("/mel/en?ref=card");

    expect(response.headers.get("location")).toBe("https://example.com/melissa/en?ref=card");
  });

  it.each(["/matheus/en", "/matheus/pt-BR", "/melissa/es", "/foo"])("lets %s through", (path) => {
    const response = get(path);

    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });
});
