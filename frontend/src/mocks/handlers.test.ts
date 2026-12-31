import { setupServer } from "msw/node";
import { afterAll, beforeAll, expect, test } from "vitest";
import { handlers } from "./handlers";

const server = setupServer(...handlers);
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());

function send(key: string, body: object) {
  return fetch("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify(body),
  });
}

test("同じキーの再送は同じ受付ID、内容違いは409", async () => {
  const first = await send("key-1", { message: "a" });
  const retry = await send("key-1", { message: "a" });
  const conflict = await send("key-1", { message: "b" });

  expect(first.status).toBe(202);
  expect(await retry.json()).toEqual(await first.json());
  expect(conflict.status).toBe(409);
});

test("メールアドレスで指定したエラーを返す", async () => {
  const response = await send("key-2", { email: "mock-503@example.com" });

  expect(response.status).toBe(503);
  expect(await response.json()).toMatchObject({ error: { code: "SERVICE_UNAVAILABLE" } });
});
