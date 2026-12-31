import { compileRules, loadRules } from "./rules";

async function cleanAddress() {
  if (!location.search) return;
  const patterns = compileRules(await loadRules());
  if (!patterns.length) return;

  const url = new URL(location.href);
  // Decode only names. Serializing searchParams would also rewrite unrelated values.
  const fields = url.search.slice(1).split("&");
  const kept = fields.filter((field) => {
    if (!field) return true;
    const [rawName] = field.split("=", 1);
    const name = new URLSearchParams("key=" + rawName).get("key") ?? "";
    return !patterns.some((pattern) => pattern.test(name));
  });

  if (kept.length === fields.length) return;
  url.search = kept.some(Boolean) ? "?" + kept.join("&") : "";
  history.replaceState(history.state, "", url.href);
}

cleanAddress();
