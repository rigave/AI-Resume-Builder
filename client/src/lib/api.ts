import type {
  Education,
  Experience,
  PersonalInfo,
  PlanId,
  Resume,
  ResumeSummary,
  SessionUser,
} from "./resumeStore";

/**
 * In production `VITE_API_URL` is the Render origin. Accept it with or without
 * the `/api` suffix so a missing suffix cannot break every request.
 */
function resolveApiBase(value: string | undefined): string {
  const configured = value?.trim();
  if (!configured) return "/api";

  const trimmed = configured.replace(/\/+$/, "");
  try {
    const url = new URL(trimmed);
    if (url.pathname === "" || url.pathname === "/") {
      return `${url.origin}/api`;
    }
  } catch {
    // Relative values such as `/api` are used as written.
  }

  return trimmed;
}

export const API_BASE = resolveApiBase(import.meta.env.VITE_API_URL);

const TOKEN_KEY = "resume-builder.token";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage can be unavailable in private mode; the in-memory session still works.
  }
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "Cannot reach the API server. Start it with `npm run dev` and try again.",
      0,
    );
  }

  if (response.status === 204) return undefined as T;

  const rawBody = await response.text().catch(() => "");
  let data: { message?: string; details?: unknown } | null = null;
  if (rawBody) {
    try {
      data = JSON.parse(rawBody) as { message?: string; details?: unknown };
    } catch {
      // Non-JSON bodies are handled by the fallback messages below.
    }
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || fallbackMessage(response.status, path, rawBody),
      response.status,
      data?.details,
    );
  }

  if (data === null) {
    throw new ApiError(
      "The API returned an unexpected response. Check VITE_API_URL and that the API server is running.",
      response.status,
    );
  }

  return data as T;
}

function fallbackMessage(status: number, path: string, rawBody: string) {
  if (status >= 500) {
    return `The API returned an error (HTTP ${status}). Make sure the API server is running and check its logs.`;
  }
  if (status === 404) {
    return `API route not found (${path}). Make sure the API server is running the latest code.`;
  }
  if (status === 429) {
    return "Too many requests. Please wait a moment and try again.";
  }

  const text = rawBody
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text && text.length <= 200 && !/^<!doctype|^<html/i.test(text)) {
    return text;
  }

  return `Request failed (HTTP ${status}). Please try again.`;
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

type AuthResponse = { token: string; user: SessionUser };

export type SignupResponse = {
  requiresVerification: true;
  email: string;
  emailSent: boolean;
  /** Only present when the API runs in development without an email provider. */
  devCode?: string;
};

export async function apiLogin(email: string, password: string) {
  const data = await apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(data.token);
  return data.user;
}

export async function apiGoogleLogin(credential: string) {
  const data = await apiRequest<AuthResponse>("/auth/google", {
    method: "POST",
    body: JSON.stringify({ credential }),
  });
  setToken(data.token);
  return data.user;
}

export async function apiSignup(name: string, email: string, password: string) {
  return apiRequest<SignupResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export async function apiVerifyEmail(email: string, code: string) {
  const data = await apiRequest<AuthResponse>("/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ email, code }),
  });
  setToken(data.token);
  return data.user;
}

export async function apiResendVerification(email: string) {
  return apiRequest<{ message: string; devCode?: string }>(
    "/auth/resend-verification",
    {
      method: "POST",
      body: JSON.stringify({ email }),
    },
  );
}

export async function apiForgotPassword(email: string) {
  return apiRequest<{ message: string }>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function apiResetPassword(token: string, password: string) {
  const data = await apiRequest<AuthResponse>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
  setToken(data.token);
  return data.user;
}

export async function apiMe() {
  const data = await apiRequest<{ user: SessionUser }>("/auth/me");
  return data.user;
}

// ---------------------------------------------------------------------------
// Resumes
// ---------------------------------------------------------------------------

export async function apiListResumes() {
  const data = await apiRequest<{ resumes: ResumeSummary[] }>("/resumes");
  return data.resumes;
}

export async function apiCreateResume(title: string) {
  const data = await apiRequest<{ resume: Resume }>("/resumes", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
  return data.resume;
}

export async function apiGetResume(id: string) {
  const data = await apiRequest<{ resume: Resume }>(
    `/resumes/${encodeURIComponent(id)}`,
  );
  return data.resume;
}

export type ResumeUpdate = {
  title?: string;
  isPublic?: boolean;
  template?: string;
  accent?: string;
  personal?: Partial<PersonalInfo>;
  summary?: string;
  skills?: string[];
  languages?: string[];
  experiences?: Omit<Experience, "id">[];
  education?: Omit<Education, "id">[];
};

export async function apiUpdateResume(id: string, input: ResumeUpdate) {
  const data = await apiRequest<{ resume: Resume }>(
    `/resumes/${encodeURIComponent(id)}`,
    { method: "PUT", body: JSON.stringify(input) },
  );
  return data.resume;
}

export async function apiDeleteResume(id: string) {
  await apiRequest<void>(`/resumes/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

// ---------------------------------------------------------------------------
// AI
// ---------------------------------------------------------------------------

export type AiResult = {
  text: string;
  aiCredits: number;
  plan: PlanId;
};

export async function apiGenerateSummary(input: {
  profession: string;
  experience?: string;
  skills?: string;
  draft?: string;
}) {
  return apiRequest<AiResult>("/ai/summary", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function apiGenerateJobDescription(input: {
  jobTitle: string;
  company?: string;
  skills?: string;
  draft?: string;
}) {
  return apiRequest<AiResult>("/ai/job-description", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// ---------------------------------------------------------------------------
// Billing
// ---------------------------------------------------------------------------

export type BillingCycle = "monthly" | "yearly";

export type BillingPlan = {
  id: PlanId;
  name: string;
  tagline: string;
  price: Record<BillingCycle, number>;
  aiCredits: number;
  maxResumes: number;
  features: string[];
  highlighted?: boolean;
};

export type RazorpayOrderResponse = {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  planId: "pro" | "premium";
  billingCycle: BillingCycle;
  prefill: { name: string; email: string };
};

export type RazorpayPaymentPayload = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export async function apiGetPlans() {
  const data = await apiRequest<{ plans: BillingPlan[] }>("/billing/plans");
  return data.plans;
}

export async function apiCreateOrder(
  planId: "pro" | "premium",
  billingCycle: BillingCycle,
) {
  return apiRequest<RazorpayOrderResponse>("/billing/order", {
    method: "POST",
    body: JSON.stringify({ planId, billingCycle }),
  });
}

export async function apiVerifyPayment(payload: RazorpayPaymentPayload) {
  return apiRequest<{
    alreadyFulfilled: boolean;
    user: SessionUser;
    subscription: unknown;
  }>("/billing/verify", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
