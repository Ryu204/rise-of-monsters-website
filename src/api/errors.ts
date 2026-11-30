export type UiError = {
  text: string;
  field?: "name" | "username" | "password";
};

const FIELDS = ["name", "username", "password"] as const;

export function describeError(status: number, body: unknown): UiError {
  const raw = JSON.stringify(body ?? "").toLowerCase();

  if (status === 0 || status >= 500 || raw.includes("internal"))
    return { text: "Server error, try again" };
  if (status === 401) return { text: "Wrong username or password" };
  if (raw.includes("exist") || raw.includes("taken") || raw.includes("used"))
    return { text: "Username already taken", field: "username" };

  const field = FIELDS.find((f) => raw.includes(`"${f}"`));
  if (field === "password")
    return { text: "Password not secure enough", field };
  if (field) return { text: `Invalid ${field}`, field };

  return { text: "Something went wrong" };
}
