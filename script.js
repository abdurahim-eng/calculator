// Simple Calculator
(function(){
  const displayEl = document.getElementById('display');
  const buttons = document.querySelectorAll('.btn');

  let expression = '';

  function updateDisplay(){
    displayEl.textContent = expression || '0';
  }

  function appendValue(v){
    // Prevent leading zeros like "00"
    if (expression === '0' && /\d/.test(v)) {
      expression = v;
    } else {
      expression += v;
    }
    updateDisplay();
  }

  function doClear(){
    expression = '';
    updateDisplay();
  }

  function doBackspace(){
    expression = expression.slice(0, -1);
    updateDisplay();
  }

  function safeEvaluate(expr){
    // Replace unicode symbols with JS operators
    const normalized = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    // Allow only digits, operators, parentheses, decimal point, spaces
    if (!/^[0-9+\-*/().\s]+$/.test(normalized)) {
      throw new Error('Invalid characters');
    }
    // Basic safety: disallow consecutive operators like /** or // etc.
    if (/[\+\-*/]{2,}/.test(normalized.replace(/\s+/g,''))) {
      // allow negative numbers by permitting a leading - or (-
      // but disallow other consecutive operators
      // we'll still try to evaluate and catch errors
    }
    // Evaluate using Function constructor (slightly safer than eval)
    // Still: only for simple local calculator usage.
    return Function('"use strict";return (' + normalized + ')')();
  }

  function doEquals(){
    if (!expression) return;
    try {
      let result = safeEvaluate(expression);
      // Fix floating point rounding for display (max 12 significant digits)
      if (typeof result === 'number' && !Number.isInteger(result)) {
        result = parseFloat(result.toPrecision(12));
      }
      expression = String(result);
      updateDisplay();
    } catch (err) {
      expression = '';
      displayEl.textContent = 'Error';
      setTimeout(updateDisplay, 900);
    }
  }

  buttons.forEach(b=>{
    b.addEventListener('click', ()=>{
      const action = b.dataset.action;
      const value = b.dataset.value;
      if (action === 'clear') doClear();
      else if (action === 'backspace') doBackspace();
      else if (action === 'equals') doEquals();
      else if (value) appendValue(value);
    });
  });

  // Keyboard support
  window.addEventListener('keydown', (ev)=>{
    const key = ev.key;
    if (/\d/.test(key)) { appendValue(key); ev.preventDefault(); return; }
    if (key === '.' ) { appendValue('.'); ev.preventDefault(); return; }
    if (key === '+' || key === '-' || key === '*' || key === '/') {
      // map * and / to × and ÷ visually optional, but we keep internal operators
      const map = {'*':'×', '/':'÷'};
      appendValue(map[key] || key);
      ev.preventDefault();
      return;
    }
    if (key === 'Enter' || key === '=') { doEquals(); ev.preventDefault(); return; }
    if (key === 'Backspace') { doBackspace(); ev.preventDefault(); return; }
    if (key === 'Escape' || key === 'c') { doClear(); ev.preventDefault(); return; }
    if (key === '(' || key === ')') { appendValue(key); ev.preventDefault(); return; }
  });

  // Initialize
  updateDisplay();
})();