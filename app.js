const resultDisplay = document.querySelector("#result");
const expressionDisplay = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");

let current = "0";
let storedValue = null;
let pendingOperator = null;
let waitingForOperand = false;
let expression = "";
let error = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) return "错误";
  const rounded = Number.parseFloat(value.toPrecision(12));
  return String(rounded);
}

function render() {
  resultDisplay.textContent = current;
  expressionDisplay.textContent = expression;
  keypad.querySelectorAll("[data-operator]").forEach((button) => {
    button.classList.toggle(
      "is-selected",
      waitingForOperand && button.dataset.operator === pendingOperator,
    );
  });
}

function reset() {
  current = "0";
  storedValue = null;
  pendingOperator = null;
  waitingForOperand = false;
  expression = "";
  error = false;
  render();
}

function enterNumber(digit) {
  if (error || waitingForOperand) {
    current = digit;
    waitingForOperand = false;
    error = false;
  } else if (current === "0") {
    current = digit;
  } else if (current.replace("-", "").length < 15) {
    current += digit;
  }
  render();
}

function enterDecimal() {
  if (error || waitingForOperand) {
    current = "0.";
    waitingForOperand = false;
    error = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
  render();
}

function calculate(left, right, operator) {
  switch (operator) {
    case "+":
      return left + right;
    case "−":
      return left - right;
    case "×":
      return left * right;
    case "÷":
      return right === 0 ? NaN : left / right;
    default:
      return right;
  }
}

function showError() {
  current = "错误";
  expression = "不能除以 0";
  storedValue = null;
  pendingOperator = null;
  waitingForOperand = true;
  error = true;
}

function chooseOperator(operator) {
  if (error) return;
  const inputValue = Number(current);

  if (pendingOperator && !waitingForOperand) {
    const result = calculate(storedValue, inputValue, pendingOperator);
    if (!Number.isFinite(result)) {
      showError();
      render();
      return;
    }
    current = formatNumber(result);
    storedValue = Number(current);
  } else if (storedValue === null || !waitingForOperand) {
    storedValue = inputValue;
  }

  pendingOperator = operator;
  waitingForOperand = true;
  expression = `${formatNumber(storedValue)} ${operator}`;
  render();
}

function equals() {
  if (error || pendingOperator === null || storedValue === null || waitingForOperand) return;

  const left = storedValue;
  const right = Number(current);
  const operator = pendingOperator;
  const result = calculate(left, right, operator);

  if (!Number.isFinite(result)) {
    showError();
  } else {
    expression = `${formatNumber(left)} ${operator} ${formatNumber(right)} =`;
    current = formatNumber(result);
    storedValue = null;
    pendingOperator = null;
    waitingForOperand = true;
  }
  render();
}

function backspace() {
  if (error) {
    reset();
    return;
  }
  if (waitingForOperand) return;
  current = current.length > 1 ? current.slice(0, -1) : "0";
  if (current === "-") current = "0";
  render();
}

function performAction(action) {
  if (action === "clear") {
    reset();
  } else if (action === "decimal") {
    enterDecimal();
  } else if (action === "equals") {
    equals();
  } else if (action === "sign" && !error) {
    if (current !== "0") current = current.startsWith("-") ? current.slice(1) : `-${current}`;
    render();
  } else if (action === "percent" && !error) {
    current = formatNumber(Number(current) / 100);
    render();
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) enterNumber(button.dataset.number);
  else if (button.dataset.operator) chooseOperator(button.dataset.operator);
  else if (button.dataset.action) performAction(button.dataset.action);
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) enterNumber(event.key);
  else if (event.key === "." || event.key === ",") enterDecimal();
  else if (event.key === "+") chooseOperator("+");
  else if (event.key === "-") chooseOperator("−");
  else if (event.key === "*") chooseOperator("×");
  else if (event.key === "/") {
    event.preventDefault();
    chooseOperator("÷");
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    equals();
  } else if (event.key === "Backspace") {
    backspace();
  } else if (event.key === "Escape" || event.key.toLowerCase() === "c") {
    reset();
  } else if (event.key === "%") {
    performAction("percent");
  }
});

render();
