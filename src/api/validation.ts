import type { SignupBody } from "./endpoints";
import type { UiError } from "./errors";

const RULES = {
  name: { min: 1, text: "Name is required" },
  username: { min: 6, text: "Username needs at least 6 characters" },
  password: { min: 8, text: "Password needs at least 8 characters" },
} as const;

// Returns the first failing field, or null if all are valid
export function validateSignup(values: SignupBody): UiError | null {
  for (const field of ["name", "username", "password"] as const) {
    if (values[field].length < RULES[field].min) {
      return { field, text: RULES[field].text };
    }
  }
  return null;
}
