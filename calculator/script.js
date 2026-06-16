const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const keys = document.querySelector(".keys");

let expression = "";
let justCalculated = false;

const operators = ["+", "-", "*", "/"];

function updateDisplay() {
  expressionDisplay.textContent = formatExpression(expression) || "0";

  const preview = calculate(expression);
  resultDisplay.textContent = preview === null ? "0" : preview;
}

function formatExpression(value) {
  return value
    .replaceAll("*", "×")
    .replaceAll("/", "÷")
    .replaceAll("-", "−");
}

function appendValue(value) {
  if (justCalculated && !operators.includes(value)) {
    expression = "";
  }

  justCalculated = false;

  if (value === ".") {
    const currentNumber = expression.split(/[+\-*/]/).pop();
    if (currentNumber.includes(".")) return;
    if (currentNumber === "") expression += "0";
  }

  if (operators.includes(value)) {
    if (expression === "" && value !== "-") return;

    const lastCharacter = expression.slice(-1);
    if (operators.includes(lastCharacter)) {
      expression = expression.slice(0, -1);
    }
  }

  expression += value;
  updateDisplay();
}

function clearCalculator() {
  expression = "";
  justCalculated = false;
  updateDisplay();
}

function deleteLastCharacter() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  updateDisplay();
}

function showFinalResult() {
  const finalResult = calculate(expression);

  if (finalResult === null) return;

  expression = String(finalResult);
  justCalculated = true;
  updateDisplay();
}

function calculate(value) {
  if (!value || operators.includes(value.slice(-1))) return null;

  try {
    const answer = Function(`"use strict"; return (${value})`)();

    if (!Number.isFinite(answer)) return "Error";

    return Number.isInteger(answer) ? answer : Number(answer.toFixed(8));
  } catch {
    return null;
  }
}

function flashKey(selector) {
  const key = document.querySelector(selector);
  if (!key) return;

  key.classList.add("is-pressed");
  setTimeout(() => key.classList.remove("is-pressed"), 120);
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const { value, action } = button.dataset;

  if (value) appendValue(value);
  if (action === "clear") clearCalculator();
  if (action === "delete") deleteLastCharacter();
  if (action === "calculate") showFinalResult();
});

document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^[0-9.]$/.test(key)) {
    appendValue(key);
    flashKey(`[data-value="${key}"]`);
    return;
  }

  if (operators.includes(key)) {
    appendValue(key);
    flashKey(`[data-value="${CSS.escape(key)}"]`);
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    showFinalResult();
    flashKey('[data-action="calculate"]');
    return;
  }

  if (key === "Backspace") {
    deleteLastCharacter();
    flashKey('[data-action="delete"]');
    return;
  }

  if (key === "Escape" || key.toLowerCase() === "c") {
    clearCalculator();
    flashKey('[data-action="clear"]');
  }
});

updateDisplay();
