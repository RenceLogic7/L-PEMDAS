document.addEventListener("DOMContentLoaded", () => {

  /* =====================
     ELEMENTS
  ====================== */

  const qEl = document.getElementById("question");
  const iEl = document.getElementById("interaction");
  const fEl = document.getElementById("feedback");
  const sEl = document.getElementById("steps");
  const answerInput = document.getElementById("answerInput");
  const modeEl = document.getElementById("mode");

  document.getElementById("generateBtn").addEventListener("click", generate);
  document.getElementById("goBtn").addEventListener("click", startStudentSteps);
  document.getElementById("checkAnswerBtn").addEventListener("click", checkAnswer);
  document.getElementById("solutionBtn").addEventListener("click", showFullSolution);

  /* =====================
     STATE
  ====================== */

  let state = {
    expression: "",
    answer: null,
    stepCount: 0,
    modeLocked: false,

    stats: {
      total: 0,
      correct: 0,
      operators: { "+": 0, "-": 0, "x": 0, "÷": 0 }
    }
  };

  /* =====================
   SUPERSCRIPT / SUBSCRIPT
====================== */

const sup = {
  "0":"⁰","1":"¹","2":"²","3":"³","4":"⁴",
  "5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹",

  "a":"ᵃ","b":"ᵇ","c":"ᶜ","d":"ᵈ","e":"ᵉ",
  "f":"ᶠ","g":"ᵍ","h":"ʰ","i":"ⁱ","j":"ʲ",
  "k":"ᵏ","l":"ˡ","m":"ᵐ","n":"ⁿ","o":"ᵒ",
  "p":"ᵖ","r":"ʳ","s":"ˢ","t":"ᵗ","u":"ᵘ",
  "v":"ᵛ","w":"ʷ","x":"ˣ","y":"ʸ","z":"ᶻ",

  "A":"ᴬ","B":"ᴮ","D":"ᴰ","E":"ᴱ","G":"ᴳ",
  "H":"ᴴ","I":"ᴵ","J":"ᴶ","K":"ᴷ","L":"ᴸ",
  "M":"ᴹ","N":"ᴺ","O":"ᴼ","P":"ᴾ","R":"ᴿ",
  "T":"ᵀ","U":"ᵁ","V":"ⱽ","W":"ᵂ",

  "+":"⁺","-":"⁻","=":"⁼",
  "(":"⁽",")":"⁾"
};

const sub = {
  "0":"₀","1":"₁","2":"₂","3":"₃","4":"₄",
  "5":"₅","6":"₆","7":"₇","8":"₈","9":"₉",

  "a":"ₐ","e":"ₑ","h":"ₕ","i":"ᵢ","j":"ⱼ",
  "k":"ₖ","l":"ₗ","m":"ₘ","n":"ₙ","o":"ₒ",
  "p":"ₚ","r":"ᵣ","s":"ₛ","t":"ₜ","u":"ᵤ",
  "v":"ᵥ","x":"ₓ",

  "+":"₊","-":"₋","=":"₌",
  "(":"₍",")":"₎"
};

function applyFormat(map){

  const el = document.activeElement;

  if (
    !el ||
    (
      el.tagName !== "INPUT" &&
      el.tagName !== "TEXTAREA"
    )
  ) return;

  const start = el.selectionStart;
  const end = el.selectionEnd;

  if (start === end) return;

  const selected = el.value.slice(start, end);

  const formatted =
    [...selected]
      .map(c => map[c] || c)
      .join("");

  el.setRangeText(
    formatted,
    start,
    end,
    "end"
  );

  el.focus();
}

/* =====================
   DESKTOP SHORTCUTS
====================== */

/* =====================
   DESKTOP + PHONE
   SUPERSCRIPT/SUBSCRIPT
====================== */

document.addEventListener("keydown", (e) => {

  const el = document.activeElement;

  if (
    !el ||
    (
      el.tagName !== "INPUT" &&
      el.tagName !== "TEXTAREA"
    )
  ) return;

  const start = el.selectionStart;
  const end = el.selectionEnd;

  if (start === end) return;

  /* =====================
     DESKTOP SUPERSCRIPT
     CTRL + SHIFT + +
  ====================== */

  if (
    e.ctrlKey &&
    e.shiftKey &&
    (
      e.key === "+" ||
      e.key === "="
    )
  ) {

    e.preventDefault();

    const selected =
      el.value.slice(start, end);

    const formatted =
      [...selected]
        .map(c => sup[c] || c)
        .join("");

    el.setRangeText(
      formatted,
      start,
      end,
      "end"
    );

    return;
  }

  /* =====================
     DESKTOP SUBSCRIPT
     CTRL + SHIFT + -
  ====================== */

  if (
    e.ctrlKey &&
    e.shiftKey &&
    (
      e.key === "-" ||
      e.code === "Minus"
    )
  ) {

    e.preventDefault();

    const selected =
      el.value.slice(start, end);

    const formatted =
      [...selected]
        .map(c => sub[c] || c)
        .join("");

    el.setRangeText(
      formatted,
      start,
      end,
      "end"
    );

    return;
  }

  /* =====================
     PHONE SUPERSCRIPT
     PRESS $
  ====================== */

  if (
    e.key === "$"
  ) {

    e.preventDefault();

    const selected =
      el.value.slice(start, end);

    const formatted =
      [...selected]
        .map(c => sup[c] || c)
        .join("");

    el.setRangeText(
      formatted,
      start,
      end,
      "end"
    );

    return;
  }

  /* =====================
     PHONE SUBSCRIPT
     PRESS %
  ====================== */

  if (
    e.key === "%"
  ) {

    e.preventDefault();

    const selected =
      el.value.slice(start, end);

    const formatted =
      [...selected]
        .map(c => sub[c] || c)
        .join("");

    el.setRangeText(
      formatted,
      start,
      end,
      "end"
    );

    return;
  }

}, true);

  /* =====================
     UTILITIES
  ====================== */

  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function normalize(expr) {
    return expr.replace(/×/g, "*").replace(/x/g, "*").replace(/÷/g, "/");
  }

  function toJS(expr) {
    return normalize(expr).replace(/\^/g, "**");
  }

  function toDisplay(expr) {
    return expr.replace(/\*\*/g, "^").replace(/\*/g, "x").replace(/\//g, "÷");
  }

  function evaluate(expr) {
    return Function(`"use strict"; return (${expr})`)();
  }

  function isNumber(x) {
    return /^-?\d+(\.\d+)?$/.test(x.replace(/\s+/g, ""));
  }

  /* =====================
     MODE ROUTER
  ====================== */

  modeEl.addEventListener("change", handleMode);

  function handleMode() {

    const mode = modeEl.value;

    resetUI();

    if (mode === "mcq") renderMCQ();
    else if (mode === "teacher") renderTeacher();
    else if (mode === "dashboard") renderDashboard();
  }

  function resetUI() {
    iEl.innerHTML = "";
    sEl.innerHTML = "";
    fEl.textContent = "";
    answerInput.value = "";
  }

  /* =====================
     GENERATE QUESTION
  ====================== */

  function generate() {

    const difficulty = document.getElementById("difficulty").value;
    const ops = ["+", "-", "x", "÷"];

    let opCount, minNum, maxNum, powerMin, powerMax;

    if (difficulty === "simple") {
      opCount = rand(2, 3);
      minNum = 2;
      maxNum = 8;
      powerMin = 2;
      powerMax = 3;
    }

    else if (difficulty === "medium") {
      opCount = rand(3, 4);
      minNum = 2;
      maxNum = 12;
      powerMin = 2;
      powerMax = 5;
    }

    else {
      opCount = rand(4, 5);
      minNum = 3;
      maxNum = 15;
      powerMin = 4;
      powerMax = 7;
    }

    let power = rand(powerMin, powerMax);

    let parts = [];

    for (let i = 0; i < opCount + 1; i++) {
      parts.push(rand(minNum, maxNum));
      if (i < opCount) {
        parts.push(ops[rand(0, ops.length - 1)]);
      }
    }

    /* RANDOM PARENTHESES */
    if (Math.random() < 0.6) {

      let numIndexes = [];

      for (let i = 0; i < parts.length; i++) {
        if (!isNaN(parts[i])) numIndexes.push(i);
      }

      if (numIndexes.length > 2) {
        let start = numIndexes[rand(0, numIndexes.length - 2)];
        let end = start + 2;

        if (end < parts.length) {
          parts[start] = "(" + parts[start];
          parts[end] = parts[end] + ")";
        }
      }
    }

    /* EXPONENT (NO PARENTHESES) */
    if (Math.random() < 0.7) {

      let numIndexes = parts
        .map((v, i) => (!isNaN(v) ? i : null))
        .filter(v => v !== null);

      let idx = numIndexes[rand(0, numIndexes.length - 1)];

      parts[idx] = `${parts[idx]} ^ ${power}`;
    }

    let expr = parts.join(" ");

    if (/^[+\-x÷]/.test(expr.trim())) {
      expr = `${rand(10, 30)} ${expr}`;
    }

    state.expression = expr;
    state.answer = evaluate(toJS(expr));

    qEl.textContent = `(${difficulty.toUpperCase()}) Evaluate: ${expr}`;

    iEl.innerHTML = "";
    sEl.innerHTML = "";
    fEl.textContent = "";
    answerInput.value = "";

    /* ✅ FIX: MCQ NOW REFRESHES PROPERLY */
    if (modeEl.value === "mcq") {
      renderMCQ();
    }
  }

  /* =====================
     STEP MODE
  ====================== */

  function startStudentSteps() {

    if (modeEl.value !== "typed") {
      fEl.textContent = "⚠️ Switch to Student Step Mode first.";
      return;
    }

    let raw = document.getElementById("expressionInput").value.trim();

    if (!raw) {
      fEl.textContent = "❌ Enter an expression first.";
      return;
    }

    state.expression = normalize(raw);
    state.answer = evaluate(toJS(raw));
    state.stepCount = 0;

    qEl.textContent = `Evaluate: ${toDisplay(raw)}`;

    resetUI();

    renderStepInput();
  }

  function renderStepInput() {

    iEl.innerHTML = `
      <h3>Step ${state.stepCount + 1}</h3>

      <div style="display:flex; gap:8px;">
        <strong>=</strong>
        <input id="stepInput" class="stepInput" placeholder="Next step">
      </div>

      <button id="nextStepBtn">Next Step</button>
    `;

    const input = document.getElementById("stepInput");
    input.focus();

    document.getElementById("nextStepBtn").onclick = nextStep;
  }

  function nextStep() {

    const input = document.getElementById("stepInput").value.trim();
    if (!input) return;

    sEl.innerHTML += `<div>= ${input}</div>`;

    state.stepCount++;

    if (isNumber(input)) {
      fEl.textContent = "✔ Ready to check answer";
      iEl.innerHTML = "";
    } else {
      renderStepInput();
    }
  }

  /* =====================
     MCQ MODE
  ====================== */

  function renderMCQ() {

    let correct = state.answer;
    let options = new Set([correct]);

    while (options.size < 4) {
      options.add(correct + rand(-10, 10));
    }

    let shuffled = [...options].sort(() => Math.random() - 0.5);

    iEl.innerHTML = "<h3>MCQ Mode</h3>";

    shuffled.forEach(opt => {
      let btn = document.createElement("button");
      btn.textContent = opt;

      btn.onclick = () => {
        answerInput.value = opt;
        checkAnswer();
      };

      iEl.appendChild(btn);
    });
  }

  /* =====================
     TEACHER MODE
  ====================== */

  function renderTeacher() {
    sEl.innerHTML = `
      <h3>👩‍🏫 Teacher Mode</h3>
      <ul>
        <li>Parentheses</li>
        <li>Exponents</li>
        <li>Multiply/Divide</li>
        <li>Add/Subtract</li>
      </ul>
    `;
  }

  /* =====================
     DASHBOARD
  ====================== */

  function renderDashboard() {

    let acc = state.stats.total
      ? ((state.stats.correct / state.stats.total) * 100).toFixed(1)
      : 0;

    let hardest = Object.entries(state.stats.operators)
      .sort((a,b)=>b[1]-a[1])[0][0];

    sEl.innerHTML = `
      <h3>📊 Dashboard</h3>

      <p>Total: ${state.stats.total}</p>
      <p>Correct: ${state.stats.correct}</p>
      <p>Accuracy: ${acc}%</p>
      <p>Hardest Operator: ${hardest}</p>
    `;
  }

  /* =====================
     ANSWER CHECK
  ====================== */

  function checkAnswer() {

    let val = answerInput.value.trim();

    if (!isNumber(val)) {
      fEl.textContent = "❌ Invalid input";
      return;
    }

    let correct = Number(val) === state.answer;

    state.stats.total++;

    if (correct) state.stats.correct++;

    fEl.textContent = correct ? "🎉 Correct!" : "❌ Wrong";
  }

  /* =====================
     FULL SOLUTION
  ====================== */

function showFullSolution() {

  sEl.innerHTML =
    "<h3>Worked Solution (Step-by-Step Explanation)</h3>";

  let expr =
    toJS(state.expression).replace(/\s+/g, "");

  let step = 1;

  let operationOrder = [];

  /* =====================
     STEP 1
  ====================== */

  sEl.innerHTML += `
    <div style="margin-bottom:15px;">
      <strong>
        Step ${step++}: Write the expression
      </strong>

      <div>
        = ${toDisplay(expr)}
      </div>
    </div>
  `;

  /* =====================
     SOLVE STEP-BY-STEP
  ====================== */

  while (!isNumber(expr)) {

    /* =====================
       PARENTHESES
    ====================== */

    let p = expr.match(/\([^()]+\)/);

    if (p) {

      let current = p[0];

      let solved =
        evaluate(current);

      let updated =
        expr.replace(current, solved);

      operationOrder.push("Parentheses");

      sEl.innerHTML += `

        <div style="margin-bottom:18px;">

          <strong>
            Step ${step++}:
            Solve Parentheses First
          </strong>

          <div>
            According to PEMDAS,
            parentheses are solved first.
          </div>

          <br>

          <div>
            Current expression:
          </div>

          <div>
            = ${toDisplay(expr)}
          </div>

          <br>

          <div>
            Solve inside bracket:
          </div>

          <div>
            = ${toDisplay(current)}
          </div>

          <div>
            = ${solved}
          </div>

          <br>

          <div>
            Replace into expression:
          </div>

          <div>
            = ${toDisplay(updated)}
          </div>

        </div>
      `;

      expr = updated;

      continue;
    }

    /* =====================
       EXPONENTS
    ====================== */

    let e =
      expr.match(
        /(?<!\d)-?\d+(\.\d+)?\*\*-?\d+(\.\d+)?/
      );

    if (e) {

      let current = e[0];

      let solved =
        evaluate(current);

      let updated =
        expr.replace(current, solved);

      operationOrder.push("Exponent");

      sEl.innerHTML += `

        <div style="margin-bottom:18px;">

          <strong>
            Step ${step++}:
            Solve Exponents
          </strong>

          <div>
            Exponents come after
            parentheses in PEMDAS.
          </div>

          <br>

          <div>
            Current expression:
          </div>

          <div>
            = ${toDisplay(expr)}
          </div>

          <br>

          <div>
            Evaluate exponent:
          </div>

          <div>
            = ${toDisplay(current)}
          </div>

          <div>
            = ${solved}
          </div>

          <br>

          <div>
            Replace into expression:
          </div>

          <div>
            = ${toDisplay(updated)}
          </div>

        </div>
      `;

      expr = updated;

      continue;
    }

    /* =====================
       MULTIPLICATION / DIVISION
    ====================== */

    let md =
      expr.match(
        /(?<!\d)-?\d+(\.\d+)?([*/])-?\d+(\.\d+)?/
      );

    if (md) {

      let current = md[0];

      let solved =
        evaluate(current);

      let updated =
        expr.replace(current, solved);

      const opName =
        md[2] === "*"
          ? "Multiplication"
          : "Division";

      operationOrder.push(opName);

      sEl.innerHTML += `

        <div style="margin-bottom:18px;">

          <strong>
            Step ${step++}:
            Perform ${opName}
          </strong>

          <div>
            ${opName} comes before
            addition and subtraction
            in PEMDAS.
          </div>

          <br>

          <div>
            Current expression:
          </div>

          <div>
            = ${toDisplay(expr)}
          </div>

          <br>

          <div>
            Solve:
          </div>

          <div>
            = ${toDisplay(current)}
          </div>

          <div>
            = ${solved}
          </div>

          <br>

          <div>
            Replace into expression:
          </div>

          <div>
            = ${toDisplay(updated)}
          </div>

        </div>
      `;

      expr = updated;

      continue;
    }

    /* =====================
       ADDITION / SUBTRACTION
    ====================== */

    let as =
      expr.match(
        /(?<!\d)-?\d+(\.\d+)?([+-])-?\d+(\.\d+)?/
      );

    if (as) {

      let current = as[0];

      let solved =
        evaluate(current);

      let updated =
        expr.replace(current, solved);

      const opName =
        as[2] === "+"
          ? "Addition"
          : "Subtraction";

      operationOrder.push(opName);

      sEl.innerHTML += `

        <div style="margin-bottom:18px;">

          <strong>
            Step ${step++}:
            Perform ${opName}
          </strong>

          <div>
            ${opName} comes after
            multiplication and division
            in PEMDAS.
          </div>

          <br>

          <div>
            Current expression:
          </div>

          <div>
            = ${toDisplay(expr)}
          </div>

          <br>

          <div>
            Solve:
          </div>

          <div>
            = ${toDisplay(current)}
          </div>

          <div>
            = ${solved}
          </div>

          <br>

          <div>
            Replace into expression:
          </div>

          <div>
            = ${toDisplay(updated)}
          </div>

        </div>
      `;

      expr = updated;

      continue;
    }

    break;
  }

  /* =====================
     ORDER SUMMARY
  ====================== */

  if (operationOrder.length > 0) {

    sEl.innerHTML += `
      <hr>

      <h4>
        📌 Order of Operations Used
      </h4>
    `;

    operationOrder.forEach((op, index) => {

      sEl.innerHTML += `
        <div>
          <strong>
            ${index + 1}${ordinalSuffix(index + 1)}:
          </strong>
          ${op}
        </div>
      `;
    });
  }

  /* =====================
     FINAL ANSWER
  ====================== */

  sEl.innerHTML += `

    <div
      class="good"
      style="
        margin-top:20px;
        font-size:18px;
      "
    >
      <strong>
        Final Answer = ${toDisplay(expr)}
      </strong>
    </div>
  `;
}

});

