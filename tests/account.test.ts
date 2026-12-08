import { describe, it, expect } from "vitest";
import { COURSE, DEFAULT_PREFS, groupVisible, normalisePrefs } from "@/lib/account";

describe("course choice", () => {
  it("falls back to every course when nothing valid is stored", () => {
    expect(normalisePrefs(null)).toEqual(DEFAULT_PREFS);
    expect(normalisePrefs({ courses: ["nope"] })).toEqual(DEFAULT_PREFS);
  });
  it("keeps known courses once, puts the main course first and fixes a main that is not chosen", () => {
    expect(normalisePrefs({ courses: ["english", "govt", "govt"], main: "govt" })).toEqual({ courses: ["govt", "english"], main: "govt" });
    expect(normalisePrefs({ courses: ["english"], main: "govt" })).toEqual({ courses: ["english"], main: "english" });
  });
  it("shows only the chosen courses' menu groups plus common tools", () => {
    const govtOnly = normalisePrefs({ courses: ["govt"], main: "govt" });
    expect(groupVisible("Govt exams", govtOnly)).toBe(true);
    expect(groupVisible("Learn", govtOnly)).toBe(false);
    expect(groupVisible("Workspace", govtOnly)).toBe(true);
    expect(COURSE[govtOnly.main].home).toBe("/govt");
  });
});
