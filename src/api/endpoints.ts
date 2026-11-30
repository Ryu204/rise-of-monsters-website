// src/api/endpoints.ts
export type JwtSchema = { accessToken: string; refreshToken: string };
export type LoggedInUser = {
  id: number;
  name: string;
  username: string;
  jwt: JwtSchema;
};
export type ResponsedUser = { id: number; name: string; username: string };

export type SignupBody = { name: string; username: string; password: string };
export type LoginBody = { username: string; password: string };
export type RefreshBody = { refreshToken: string };

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; body: unknown }; // status 0 = network failure

const URLS = {
  login: "/api/login",
  signup: "/api/signup",
  refresh: "/api/refresh",
  me: "/api/me",
};

// ---- MOCK SERVER: delete this block when the real server exists ----
function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function reply(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status });
}

function bearer(init: RequestInit) {
  const headers = init.headers as Record<string, string>;
  return (headers.Authorization ?? "").replace("Bearer ", "");
}

class MockServer {
  // users persist in localStorage so a page reload keeps accounts
  #users: (SignupBody & { id: number })[] = JSON.parse(
    localStorage.getItem("mockUsers") ?? "[]",
  );
  #validAccess = new Set<string>(); // issued access tokens; anything else = expired

  async handle(url: string, init: RequestInit): Promise<Response> {
    await sleep(300);
    console.log("[mock]", init.method, url);
    const body = init.body ? JSON.parse(String(init.body)) : {};
    switch (url) {
      case URLS.signup:
        return this.#signup(body);
      case URLS.login:
        return this.#login(body);
      case URLS.refresh:
        return this.#refresh(body);
      case URLS.me:
        return this.#me(bearer(init));
      default:
        return reply(404, {});
    }
  }

  #issue(userId: number): JwtSchema {
    const stamp = Date.now();
    const jwt = {
      accessToken: `access-${userId}-${stamp}`,
      refreshToken: `refresh-${userId}-${stamp}`,
    };
    this.#validAccess.add(jwt.accessToken);
    return jwt;
  }

  #signup(b: SignupBody) {
    if (b.username === "boom") return reply(500, { reason: "internal error" });
    if (this.#users.some((u) => u.username === b.username))
      return reply(400, { reason: "username exists" });
    if (b.password.length < 8)
      return reply(400, { reason: "invalid", field: "password" });
    const user = { id: this.#users.length + 1, ...b };
    this.#users.push(user);
    localStorage.setItem("mockUsers", JSON.stringify(this.#users));
    return reply(200, {
      id: user.id,
      name: user.name,
      username: user.username,
    });
  }

  #login(b: LoginBody) {
    const user = this.#users.find(
      (u) => u.username === b.username && u.password === b.password,
    );
    if (!user) return reply(401, { message: "bad credentials" });
    return reply(200, {
      id: user.id,
      name: user.name,
      username: user.username,
      jwt: this.#issue(user.id),
    });
  }

  #refresh(b: RefreshBody) {
    const id = Number(b.refreshToken.split("-")[1]);
    if (
      !b.refreshToken.startsWith("refresh-") ||
      !this.#users.some((u) => u.id === id)
    )
      return reply(401, { message: "bad token" });
    return reply(200, this.#issue(id));
  }

  #me(token: string) {
    const user = this.#users.find((u) => u.id === Number(token.split("-")[1]));
    if (!this.#validAccess.has(token) || !user)
      return reply(401, { message: "expired" });
    return reply(200, {
      id: user.id,
      name: user.name,
      username: user.username,
    });
  }
}

const server = new MockServer();

async function send(url: string, init: RequestInit) {
  const res = await server.handle(url, init);
  console.log("[mock]", init.method, url, res.status);
  return res;
}
// ---- END MOCK. Real server: replace `send` body with `return fetch(url, init);` ----

type RequestOptions = {
  method: "GET" | "POST";
  body?: object;
  token?: string | null;
};

async function request<T>(
  url: string,
  { method, body, token }: RequestOptions,
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    const res = await send(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => null);
    return res.ok
      ? { ok: true, data: data as T }
      : { ok: false, status: res.status, body: data };
  } catch {
    return { ok: false, status: 0, body: null };
  }
}

export function signup(body: SignupBody) {
  return request<ResponsedUser>(URLS.signup, { method: "POST", body });
}

export function login(body: LoginBody) {
  return request<LoggedInUser>(URLS.login, { method: "POST", body });
}

export function refresh(body: RefreshBody) {
  return request<JwtSchema>(URLS.refresh, { method: "POST", body });
}

export function me(token: string | null) {
  return request<ResponsedUser>(URLS.me, { method: "GET", token });
}
