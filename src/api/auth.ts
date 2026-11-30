// src/api/auth.ts
import {
  login,
  me,
  refresh,
  signup,
  type ApiResult,
  type JwtSchema,
  type LoggedInUser,
  type LoginBody,
  type ResponsedUser,
  type SignupBody,
} from "./endpoints";

const REFRESH_KEY = "refreshToken";

class AuthSession {
  #accessToken: string | null = null; // memory only
  #refreshing: Promise<boolean> | null = null; // the in-flight refresh, shared by all callers

  get accessToken() {
    return this.#accessToken;
  }

  get refreshToken() {
    return localStorage.getItem(REFRESH_KEY);
  }

  setTokens(jwt: JwtSchema) {
    this.#accessToken = jwt.accessToken;
    localStorage.setItem(REFRESH_KEY, jwt.refreshToken);
  }

  async login(body: LoginBody): Promise<ApiResult<ResponsedUser>> {
    const result = await login(body);
    if (!result.ok) return result;
    const { jwt, ...user } = result.data;
    this.setTokens(jwt);
    return { ok: true, data: user };
  }

  async signup(body: SignupBody): Promise<ApiResult<ResponsedUser>> {
    const created = await signup(body);
    if (!created.ok) return created;
    return this.login({ username: body.username, password: body.password });
  }

  // Run an API call with the access token. On 401: refresh once, retry once.
  async authed<T>(
    call: (token: string | null) => Promise<ApiResult<T>>,
  ): Promise<ApiResult<T>> {
    const first = await call(this.#accessToken);
    if (first.ok || first.status !== 401) return first;
    if (!(await this.#refresh())) return first;
    return call(this.#accessToken);
  }

  // Auto-login at startup: the user, or null if they must log in
  async restore(): Promise<ResponsedUser | null> {
    if (!(await this.#refresh())) return null;
    const result = await this.authed(me);
    return result.ok ? result.data : null;
  }

  #refresh() {
    this.#refreshing ??= this.#doRefresh().finally(() => {
      this.#refreshing = null;
    });
    return this.#refreshing;
  }

  async #doRefresh() {
    const refreshToken = this.refreshToken;
    if (!refreshToken) return false;
    const result = await refresh({ refreshToken });
    if (result.ok) {
      this.setTokens(result.data);
      return true;
    }
    if (result.status === 401) localStorage.removeItem(REFRESH_KEY); // dead token, drop it
    return false; // network/5xx: keep the token, try again later
  }
}

export const session = new AuthSession();
