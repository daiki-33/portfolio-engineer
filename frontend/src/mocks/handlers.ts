import { HttpResponse, http } from "msw";

// ローカル用の問い合わせAPI。契約は docs/contact.openapi.yaml。
// メールアドレスを mock-503@example.com のようにすると、そのエラーを返す。
const errorCodes: Record<number, string> = {
  400: "VALIDATION_ERROR",
  403: "FORBIDDEN",
  409: "IDEMPOTENCY_CONFLICT",
  413: "PAYLOAD_TOO_LARGE",
  429: "RATE_LIMITED",
  500: "INTERNAL_ERROR",
  503: "SERVICE_UNAVAILABLE",
};

const accepted = new Map<string, { body: string; inquiryId: string }>();

function errorResponse(status: number, code = errorCodes[status]) {
  return HttpResponse.json(
    { error: { code, requestId: crypto.randomUUID() } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export const handlers = [
  http.post("*/api/contact", async ({ request }) => {
    const key = request.headers.get("Idempotency-Key");
    if (!key) return errorResponse(400, "INVALID_IDEMPOTENCY_KEY");

    const body = await request.text();
    const requested = /"mock-(\d{3})@example\.com"/.exec(body)?.[1];
    if (requested && Number(requested) in errorCodes) return errorResponse(Number(requested));

    const previous = accepted.get(key);
    if (previous && previous.body !== body) return errorResponse(409);

    const inquiryId = previous?.inquiryId ?? crypto.randomUUID();
    accepted.set(key, { body, inquiryId });
    return HttpResponse.json(
      { inquiryId, status: "accepted" },
      { status: 202, headers: { "Cache-Control": "no-store" } },
    );
  }),
];
