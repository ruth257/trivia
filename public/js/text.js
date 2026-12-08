// Writes text that may contain `inline code` (between backticks) safely, without innerHTML.
export function renderInline(el, text) {
  el.replaceChildren();
  text.split("`").forEach((part, i) => {
    if (i % 2 === 1) {
      const code = document.createElement("code");
      code.textContent = part;
      el.append(code);
    } else {
      el.append(part);
    }
  });
}
