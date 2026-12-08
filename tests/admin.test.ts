import { describe, it, expect } from "vitest";
import { isAdminEmail } from "@/lib/admin";
import { blankProfile } from "@/content/profile";
import { profileSchema } from "@/lib/schemas";

describe("admin", () => {
  it("only the admin address (any case, spaces trimmed) is admin", () => {
    expect(isAdminEmail("kvish318@gmail.com")).toBe(true);
    expect(isAdminEmail("  KVish318@Gmail.com ")).toBe(true);
    expect(isAdminEmail("student@gmail.com")).toBe(false);
    expect(isAdminEmail("kvish318@gmai.com")).toBe(false);
    expect(isAdminEmail(undefined)).toBe(false);
  });
  it("new accounts get an empty profile that passes validation", () => {
    const p = blankProfile("Ravi Kumar", "ravi@example.com", "9876543210");
    expect(profileSchema.safeParse(p).success).toBe(true);
    expect(p.experience).toEqual([]);
  });
});
