import { parse, string } from "valibot";

export const defaultRules = "^utm_";

export async function loadRules() {
  const { rules } = await chrome.storage.local.get({ rules: defaultRules });
  return parse(string(), rules);
}

export function compileRules(source: string) {
  const patterns = [];
  for (const [index, line] of source.split("\n").entries()) {
    if (!line.trim()) continue;
    try {
      patterns.push(new RegExp(line, "u"));
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      throw new SyntaxError(`Line ${index + 1}: ${error.message}`);
    }
  }
  return patterns;
}
