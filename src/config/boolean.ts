/**
 * Parses a boolean action input. An empty value means `false`.
 *
 * @param value - Raw input value.
 * @param name  - Input name, used in the error message.
 * @returns The parsed flag.
 * @throws If the value is neither `true` nor `false`.
 */
export function parseBoolean(value: string, name: string): boolean {
  const normalized = value.toLowerCase();

  if (normalized === "true") return true;
  if (normalized === "false" || normalized === "") return false;

  throw new Error(`Invalid ${name}: "${value}". Accepted values: true, false.`);
}
