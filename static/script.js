const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const historyList = document.getElementById("historyList");
let expression = "";

function render() {
  expressionEl.textContent = expression || "0";
}
function append(value) {
  if (expression.length >= 100) return;
  expression += value;
  render();
}
function clear() {
  expression = "";
  resultEl.textContent = "0";
  render();
}
function backspace() {
  expression = expression.slice(0, -1);
  render();
}
async function calculate() {
  if (!expression.trim()) return;
  try {
    const response = await fetch("/api/calculate", {
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify({expression})
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Calculation failed");
    resultEl.textContent = data.result;
    loadHistory();
  } catch (error) {
    resultEl.textContent = error.message;
  }
}
async function loadHistory() {
  const response = await fetch("/api/history");
  const rows = await response.json();
  if (!rows.length) {
    historyList.innerHTML = '<div class="empty-state"><div class="empty-icon">↗</div><p>No calculations yet</p><span>Your results will appear here.</span></div>';
    return;
  }
  historyList.innerHTML = rows.map(row => `
    <div class="history-item" data-expression="${escapeHtml(row.expression)}">
      <div class="history-expression">${escapeHtml(row.expression)} =</div>
      <div class="history-result">${escapeHtml(row.result)} <small>RECALL ↗</small></div>
    </div>`).join("");
  historyList.querySelectorAll(".history-item").forEach(item => {
    item.addEventListener("click", () => {
      expression = item.dataset.expression;
      resultEl.textContent = "0";
      render();
    });
  });
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
document.getElementById("keypad").addEventListener("click", event => {
  const key = event.target.closest("button");
  if (!key) return;
  if (key.dataset.action === "clear") clear();
  else if (key.dataset.action === "backspace") backspace();
  else if (key.dataset.action === "equals") calculate();
  else if (key.dataset.value) append(key.dataset.value);
});
document.getElementById("clearAll").addEventListener("click", clear);
document.getElementById("clearHistory").addEventListener("click", async () => {
  await fetch("/api/history", {method:"DELETE"});
  loadHistory();
});
document.addEventListener("keydown", event => {
  if (/^[0-9.+\-*/()%]$/.test(event.key)) append(event.key);
  else if (event.key === "Enter" || event.key === "=") { event.preventDefault(); calculate(); }
  else if (event.key === "Backspace") backspace();
  else if (event.key === "Escape") clear();
});
render();
loadHistory();
