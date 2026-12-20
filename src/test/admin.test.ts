import { describe, expect, it } from "vitest";
import { ADMIN_EMAIL, isAdminUser } from "@/lib/admin";

describe("isAdminUser", () => {
  it("accepts the confirmed admin email regardless of case and whitespace", () => {
    expect(isAdminUser({ email: ` ${ADMIN_EMAIL.toUpperCase()} `, email_confirmed_at: "2026-01-01T00:00:00Z" })).toBe(true);
  });

  it("rejects the admin email when it is not confirmed", () => {
    expect(isAdminUser({ email: ADMIN_EMAIL })).toBe(false);
  });

  it("rejects other users and missing users", () => {
    expect(isAdminUser({ email: "someone@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" })).toBe(false);
    expect(isAdminUser(null)).toBe(false);
    expect(isAdminUser(undefined)).toBe(false);
  });
});
