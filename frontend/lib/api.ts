import { clearAccessToken, getAccessToken, setAccessToken } from "./auth-storage";
import { getApiBaseUrl } from "./config";

const base = () => getApiBaseUrl();

export type User = {
  id: string;
  email: string;
  name?: string;
  timezone?: string;
  weekStartsOn?: "monday" | "sunday";
};

export type PatchUsersMeBody = {
  name?: string;
  timezone?: string | null;
  weekStartsOn?: "monday" | "sunday" | null;
};

function shouldAttemptRefresh(path: string): boolean {
  if (path.includes("/auth/login")) return false;
  if (path.includes("/auth/register")) return false;
  if (path.includes("/auth/refresh")) return false;
  return true;
}

export async function tryRefreshSession(): Promise<boolean> {
  const res = await fetch(`${base()}/auth/refresh`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) {
    clearAccessToken();
    return false;
  }
  const data = (await res.json()) as { accessToken: string };
  setAccessToken(data.accessToken);
  return true;
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const url = `${base()}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers(init.headers);
  const token = getAccessToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (
    init.body &&
    typeof init.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  let res = await fetch(url, { ...init, credentials: "include", headers });

  if (res.status === 401 && shouldAttemptRefresh(path)) {
    const ok = await tryRefreshSession();
    if (ok) {
      const headers2 = new Headers(init.headers);
      const next = getAccessToken();
      if (next) {
        headers2.set("Authorization", `Bearer ${next}`);
      }
      if (
        init.body &&
        typeof init.body === "string" &&
        !headers2.has("Content-Type")
      ) {
        headers2.set("Content-Type", "application/json");
      }
      res = await fetch(url, {
        ...init,
        credentials: "include",
        headers: headers2,
      });
    }
  }

  return res;
}

export async function getMe(): Promise<User> {
  const res = await apiFetch("/auth/me", { method: "GET" });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    throw new Error(err.error?.message ?? "Failed to load user");
  }
  const data = (await res.json()) as { user: User };
  return data.user;
}

export async function patchMe(body: PatchUsersMeBody): Promise<User> {
  const res = await apiFetch("/users/me", {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res));
  }
  const data = (await res.json()) as { user: User };
  return data.user;
}

export async function logoutRequest(): Promise<void> {
  await fetch(`${base()}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
  clearAccessToken();
}

export async function readErrorMessage(res: Response): Promise<string> {
  const data = (await res.json().catch(() => ({}))) as {
    error?: { message?: string };
  };
  return data.error?.message ?? `Request failed (${res.status})`;
}
