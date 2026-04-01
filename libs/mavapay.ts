import crypto from "crypto";

const DEFAULT_BASE_URL =
  process.env.MAVAPAY_API_BASE_URL ?? "https://staging.api.mavapay.co/api/v1";

type MavapayResponse<T> = {
  status?: string;
  message?: string;
  data?: T;
};

function getHeaders() {
  const apiKey = process.env.MAVAPAY_API_KEY;

  if (!apiKey) {
    throw new Error(
      "Missing MAVAPAY_API_KEY. Add it to .env.local before using payment flows.",
    );
  }

  return {
    "Content-Type": "application/json",
    "X-API-KEY": apiKey,
  };
}

export async function postToMavapay<T>(path: string, body: unknown) {
  const response = await fetch(`${DEFAULT_BASE_URL}${path}`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const payload = (await response
    .json()
    .catch(() => ({}))) as MavapayResponse<T>;

  if (!response.ok) {
    throw new Error(
      payload.message ??
        `Mavapay request failed with status ${response.status}`,
    );
  }

  return payload;
}

export async function getFromMavapay<T>(
  path: string,
  query?: Record<string, string>,
) {
  const url = new URL(`${DEFAULT_BASE_URL}${path}`);

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value) {
      url.searchParams.set(key, value);
    }
  });

  const response = await fetch(url, {
    method: "GET",
    headers: getHeaders(),
    cache: "no-store",
  });

  const payload = (await response
    .json()
    .catch(() => ({}))) as MavapayResponse<T>;

  if (!response.ok) {
    throw new Error(
      payload.message ??
        `Mavapay request failed with status ${response.status}`,
    );
  }

  return payload;
}

export function verifyWebhookSignature(
  rawBody: string,
  signature?: string | null,
) {
  const secret = process.env.MAVAPAY_WEBHOOK_SECRET;

  if (!secret || !signature) {
    return false;
  }

  const digest = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  const expected = Buffer.from(digest);
  const received = Buffer.from(signature);

  if (expected.length !== received.length) {
    return false;
  }

  return crypto.timingSafeEqual(expected, received);
}

export function resolvePaymentLink(data: Record<string, unknown>) {
  const configuredField =
    process.env.MAVAPAY_PAYMENT_LINK_URL_FIELD ?? "checkoutUrl";
  const directUrl = data[configuredField];

  if (typeof directUrl === "string") {
    return directUrl;
  }

  const fallbackUrl = data.url ?? data.paymentUrl ?? data.hostedUrl;
  return typeof fallbackUrl === "string" ? fallbackUrl : undefined;
}
