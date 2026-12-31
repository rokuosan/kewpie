const form = document.querySelector('form');
const input = document.querySelector('#rules');
const reset = document.querySelector('#reset');
const status = document.querySelector('[role="status"]');

function setDisabled(disabled) {
  for (const control of form.elements) control.disabled = disabled;
}

loadRules().then(rules => {
  input.value = rules;
  setDisabled(false);
}).catch(error => {
  status.textContent = `設定を読み込めませんでした: ${error.message}`;
});

function clearFeedback() {
  input.setCustomValidity('');
  status.textContent = '';
}

input.addEventListener('input', clearFeedback);
reset.addEventListener('click', () => {
  clearFeedback();
  input.value = defaultRules;
  input.focus();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  try {
    compileRules(input.value);
  } catch (error) {
    input.setCustomValidity(error.message);
    input.reportValidity();
    return;
  }

  setDisabled(true);
  try {
    await chrome.storage.local.set({ rules: input.value });
    status.textContent = '保存しました。次に開くページから適用します。';
  } catch (error) {
    status.textContent = `保存できませんでした: ${error.message}`;
  } finally {
    setDisabled(false);
  }
});
