export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

let cachedToken: string | null = null;
let tokenFetchedAt = 0;
const TOKEN_TTL_MS = 45 * 60 * 1000; // 45 minutes

export function clearCachedToken() {
  cachedToken = null;
  tokenFetchedAt = 0;
}

export async function getAccessToken(forceRefresh = false): Promise<string> {
  if (
    !forceRefresh &&
    cachedToken &&
    Date.now() - tokenFetchedAt < TOKEN_TTL_MS
  ) {
    return cachedToken;
  }

  const res = await fetch("/api/token", {
    method: "GET",
    cache: "no-store",
    credentials: "include",
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    clearCachedToken();
    throw new ApiError(
      data?.message || "Authentication required.",
      res.status,
      data?.code
    );
  }

  cachedToken = data.token;
  tokenFetchedAt = Date.now();
  return data.token;
}

interface FetchOptions extends RequestInit {
  auth?: boolean;
}

export async function apiRequest<T = unknown>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const { auth = false, headers = {}, ...rest } = options;
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const buildHeaders = async (forceRefresh = false) => {
    const reqHeaders = new Headers(headers);
    if (
      !reqHeaders.has("Content-Type") &&
      rest.body &&
      !(rest.body instanceof FormData)
    ) {
      reqHeaders.set("Content-Type", "application/json");
    }
    if (auth) {
      const token = await getAccessToken(forceRefresh);
      reqHeaders.set("Authorization", `Bearer ${token}`);
    }
    return reqHeaders;
  };

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: await buildHeaders(false),
    });
  } catch {
    throw new ApiError(
      "Unable to reach the Keya Salon server. Please check your connection.",
      503
    );
  }

  // Retry once with a fresh JWT if expired
  if (auth && response.status === 401) {
    clearCachedToken();
    try {
      response = await fetch(url, {
        ...rest,
        headers: await buildHeaders(true),
      });
    } catch {
      throw new ApiError("Unable to reach the Keya Salon server.", 503);
    }
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload?.code
    );
  }

  return payload as T;
}

export async function uploadImageFile(file: File): Promise<string> {
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowed.includes(file.type)) {
    throw new ApiError(
      "Invalid image format. Please choose a JPEG, PNG, WebP, or GIF image.",
      400
    );
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new ApiError("Image size must be 5MB or smaller.", 400);
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await apiRequest<{
    success: boolean;
    data: { url: string };
  }>("/api/upload/image", {
    method: "POST",
    body: formData,
  });

  if (!response?.data?.url) {
    throw new ApiError("Image upload failed. Please try again.", 502);
  }

  return response.data.url;
}
