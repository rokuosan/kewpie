import { compileRules, defaultRules, loadRules } from "./rules";

const form = document.querySelector("form");
const input = document.querySelector("#rules");
const reset = document.querySelector("#reset");
const save = document.querySelector('[type="submit"]');
const status = document.querySelector('[role="status"]');

if (
  !form ||
  !(input instanceof HTMLTextAreaElement) ||
  !(reset instanceof HTMLButtonElement) ||
  !(save instanceof HTMLButtonElement) ||
  !status
) {
  throw new Error("Missing popup controls");
}

const controls = [input, reset, save];
function setDisabled(disabled: boolean) {
  for (const control of controls) control.disabled = disabled;
}

loadRules()
  .then((rules) => {
    input.value = rules;
    setDisabled(false);
  })
  .catch((error: unknown) => {
    status.textContent = `Could not load rules: ${String(error)}`;
  });

const clearFeedback = () => {
  input.setCustomValidity("");
  status.textContent = "";
};

input.addEventListener("input", clearFeedback);
reset.addEventListener("click", () => {
  clearFeedback();
  input.value = defaultRules;
  input.focus();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    compileRules(input.value);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    input.setCustomValidity(error.message);
    input.reportValidity();
    return;
  }

  setDisabled(true);
  try {
    await chrome.storage.local.set({ rules: input.value });
    status.textContent = "Saved. Rules apply on the next page load.";
  } catch (error) {
    status.textContent = `Could not save rules: ${String(error)}`;
  } finally {
    setDisabled(false);
  }
});
