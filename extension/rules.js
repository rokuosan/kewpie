const defaultRules = '^utm_';

async function loadRules() {
  const { rules } = await chrome.storage.local.get({ rules: defaultRules });
  return rules;
}

function compileRules(source) {
  const patterns = [];
  for (const [index, line] of source.split('\n').entries()) {
    if (!line.trim()) continue;
    try {
      patterns.push(new RegExp(line, 'u'));
    } catch (error) {
      throw new SyntaxError(`${index + 1} 行目: ${error.message}`);
    }
  }
  return patterns;
}
