export function validateRequest(data: unknown): string | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Invalid request body";
  }

  const { title, priority, skill, effortPoints } = data as Record<
    string,
    unknown
  >;

  if (
    typeof title !== "string" ||
    title.trim().length < 3 ||
    title.trim().length > 120
  ) {
    return "Title must be between 3 and 120 characters";
  }

  if (![1, 2, 3].includes(priority as number)) {
    return "Priority must be 1, 2, or 3";
  }

  if (!["api", "ui", "data", "security"].includes(skill as string)) {
    return "Invalid skill";
  }

  if (
    !Number.isInteger(effortPoints) ||
    (effortPoints as number) < 1 ||
    (effortPoints as number) > 5
  ) {
    return "Effort points must be between 1 and 5";
  }

  return null;
}