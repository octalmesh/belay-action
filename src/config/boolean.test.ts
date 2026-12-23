import { describe, expect, it } from "vitest";

import { parseBoolean } from "./boolean";

describe("parseBoolean", () => {
  it("accepts true and false in any case", () => {
    expect(parseBoolean("True", "flag")).toBe(true);
    expect(parseBoolean("FALSE", "flag")).toBe(false);
    expect(parseBoolean("", "flag")).toBe(false);
  });

  it("rejects anything else", () => {
    expect(() => parseBoolean("yes", "flag")).toThrow('Invalid flag: "yes"');
  });
});
