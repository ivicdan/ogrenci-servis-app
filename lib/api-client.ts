// Tarayıcı tarafında kullanılan API yardımcısı
// Aynı kullanıcı aynı anda veli, şoför ve firma hesabına sahip olabildiğinden,
// her rolün oturum token'ı kendi anahtarında saklanır — biri giriş yapınca
// diğer rollerin oturumu kapanmasın diye.

export type Role = "FIRM" | "PARENT" | "DRIVER";

function tokenKey(role: Role) {
  return `token_${role}`;
}

export function getToken(role: Role): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(tokenKey(role));
}

export function setToken(role: Role, token: string) {
  localStorage.setItem(tokenKey(role), token);
}

export function clearToken(role: Role) {
  localStorage.removeItem(tokenKey(role));
}

function roleFromPath(path: string): Role | null {
  if (path.startsWith("/api/firma")) return "FIRM";
  if (path.startsWith("/api/veli")) return "PARENT";
  if (path.startsWith("/api/sofor")) return "DRIVER";
  return null;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<{ data?: T; error?: string; status: number }> {
  const role = roleFromPath(path);
  const token = role ? getToken(role) : null;

  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const json = await res.json().catch(() => ({}));

  return { data: json as T, error: json.error, status: res.status };
}
