import { describe, expect, it } from "vitest";
import { validateRequest } from "../src/lib/validation";

describe("Request validation", () => {
  it("should accept valid request data", () => {
    const result = validateRequest({
      title: "Fix payment API",
      priority: 1,
      skill: "api",
      effortPoints: 2,
    });

    expect(result).toBeNull();
  });

  it("should reject a title shorter than 3 characters", () => {
    const result = validateRequest({
      title: "AB",
      priority: 1,
      skill: "api",
      effortPoints: 2,
    });

    expect(result).toBe("Title must be between 3 and 120 characters");
  });

  it("should reject an invalid priority", () => {
    const result = validateRequest({
      title: "Fix payment API",
      priority: 4,
      skill: "api",
      effortPoints: 2,
    });

    expect(result).toBe("Priority must be 1, 2, or 3");
  });

  it("should reject an invalid skill", () => {
    const result = validateRequest({
      title: "Fix payment API",
      priority: 1,
      skill: "testing",
      effortPoints: 2,
    });

    expect(result).toBe("Invalid skill");
  });

  it("should reject effort points outside the 1-5 range", () => {
    const result = validateRequest({
      title: "Fix payment API",
      priority: 1,
      skill: "api",
      effortPoints: 6,
    });

    expect(result).toBe("Effort points must be between 1 and 5");
  });
});