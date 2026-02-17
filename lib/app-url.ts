function normalizeAbsoluteUrl(input: string) {
  const value = input.trim();
  if (!value) {
    return "";
  }

  try {
    const parsed = new URL(value);
    parsed.pathname = parsed.pathname.replace(/\/+$/, "");
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return "";
  }
}

export function getConfiguredPublicBaseUrl() {
  return normalizeAbsoluteUrl(
    process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "",
  );
}

export function getPublicBaseUrl() {
  const configured = getConfiguredPublicBaseUrl();
  if (configured) {
    return configured;
  }

  if (typeof window !== "undefined" && window.location?.origin) {
    return normalizeAbsoluteUrl(window.location.origin);
  }

  return "";
}
