type ApiErrorPayload = {
  error?: string;
  message?: string;
};

type JsonRequestInit = Omit<RequestInit, "body"> & {
  body?: unknown;
};

export class RequestJsonError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "RequestJsonError";
    this.status = status;
  }
}

function getErrorMessage(payload: ApiErrorPayload | null, status: number) {
  if (typeof payload?.error === "string" && payload.error.trim()) {
    return payload.error;
  }

  if (typeof payload?.message === "string" && payload.message.trim()) {
    return payload.message;
  }

  return `Request failed with status ${status}`;
}

export async function requestJson<T>(
  input: RequestInfo | URL,
  init: JsonRequestInit = {},
): Promise<T> {
  const hasBody = typeof init.body !== "undefined";
  const headers = new Headers(init.headers);

  if (hasBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(input, {
    ...init,
    headers,
    body: hasBody ? JSON.stringify(init.body) : undefined,
  });

  const payload = (await response.json().catch(() => null)) as
    | (T & ApiErrorPayload)
    | ApiErrorPayload
    | null;

  if (!response.ok) {
    throw new RequestJsonError(
      getErrorMessage(payload as ApiErrorPayload | null, response.status),
      response.status,
    );
  }

  if (payload === null) {
    throw new RequestJsonError("Invalid JSON response", response.status);
  }

  return payload as T;
}
