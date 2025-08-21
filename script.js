
    const resultEl = document.getElementById('result');
    const historyEl = document.getElementById('history');
    const themeToggle = document.getElementById('themeToggle');

    const state = {
      displayValue: '0',
      firstOperand: null,
      waitingForSecondOperand: false,
      operator: null,
      lastEval: null,
    };

    function updateDisplay() {
      resultEl.textContent = state.displayValue;
      const hist = [];
      if (state.firstOperand !== null) hist.push(formatNumber(state.firstOperand));
      if (state.operator) hist.push(state.operator);
      if (state.waitingForSecondOperand) hist.push('…');
      historyEl.textContent = hist.join(' ');
    }

    function inputDigit(digit) {
      if (state.waitingForSecondOperand) {
        state.displayValue = digit;
        state.waitingForSecondOperand = false;
      } else {
        state.displayValue = state.displayValue === '0' ? digit : state.displayValue + digit;
      }
    }

    function inputDecimal() {
      if (state.waitingForSecondOperand) {
        state.displayValue = '0.';
        state.waitingForSecondOperand = false;
        return;
      }
      if (!state.displayValue.includes('.')) {
        state.displayValue += '.';
      }
    }

    function clearAll() {
      state.displayValue = '0';
      state.firstOperand = null;
      state.waitingForSecondOperand = false;
      state.operator = null;
      state.lastEval = null;
    }

    function backspace() {
      if (state.waitingForSecondOperand) return; // do nothing
      if (state.displayValue.length <= 1 || (state.displayValue.length === 2 && state.displayValue.startsWith('-'))) {
        state.displayValue = '0';
      } else {
        state.displayValue = state.displayValue.slice(0, -1);
      }
    }

    function percent() {
      const current = parseFloat(state.displayValue);
      if (!Number.isFinite(current)) return;
      state.displayValue = String(current / 100);
    }

    function handleOperator(nextOperator) {
      const inputValue = parseFloat(state.displayValue);

      if (state.operator && state.waitingForSecondOperand) {
        state.operator = nextOperator; // change operator before entering second operand
        updateDisplay();
        return;
      }

      if (state.firstOperand === null && Number.isFinite(inputValue)) {
        state.firstOperand = inputValue;
      } else if (state.operator) {
        const result = calculate(state.firstOperand, inputValue, state.operator);
        state.displayValue = formatResult(result);
        state.firstOperand = result;
      }

      state.waitingForSecondOperand = true;
      state.operator = nextOperator;
    }

    function calculate(first, second, operator) {
      switch (operator) {
        case '+': return first + second;
        case '-': return first - second;
        case '*': return first * second;
        case '/': return second === 0 ? NaN : first / second;
        default: return second;
      }
    }

    function formatResult(num) {
      if (!Number.isFinite(num)) return 'Error';
      // Limit to avoid overflow in UI
      const s = String(+parseFloat(num.toFixed(12))); // trim floating error
      return s.length > 16 ? Number(num).toExponential(6) : s;
    }

    function formatNumber(num) {
      if (!Number.isFinite(num)) return 'Error';
      return String(num);
    }

    function equals() {
      const inputValue = parseFloat(state.displayValue);
      if (state.operator === null) return; // nothing to do
      if (state.waitingForSecondOperand) {
        // e.g., 5 + = => treat as 5 + 5
        state.displayValue = formatResult(calculate(state.firstOperand, state.firstOperand, state.operator));
      } else {
        const result = calculate(state.firstOperand, inputValue, state.operator);
        state.displayValue = formatResult(result);
        state.lastEval = { a: state.firstOperand, b: inputValue, op: state.operator };
      }
      state.firstOperand = null;
      state.operator = null;
      state.waitingForSecondOperand = false;
      historyEl.textContent = '';
    }

    document.querySelector('.keys').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;

      if (btn.dataset.num) {
        inputDigit(btn.dataset.num);
      } else if (btn.dataset.op) {
        handleOperator(btn.dataset.op);
      } else if (btn.dataset.action === 'decimal') {
        inputDecimal();
      } else if (btn.dataset.action === 'clear') {
        clearAll();
      } else if (btn.dataset.action === 'backspace') {
        backspace();
      } else if (btn.dataset.action === 'percent') {
        percent();
      } else if (btn.dataset.action === 'equals') {
        equals();
      }
      updateDisplay();
    });

    // Keyboard support
    window.addEventListener('keydown', (e) => {
      const { key } = e;
      if (/^[0-9]$/.test(key)) { inputDigit(key); }
      else if (key === '.') { inputDecimal(); }
      else if (key === '+' || key === '-' || key === '*' || key === '/') { handleOperator(key); }
      else if (key === '%') { percent(); }
      else if (key === 'Enter' || key === '=') { e.preventDefault(); equals(); }
      else if (key === 'Backspace') { backspace(); }
      else if (key === 'Escape' || key.toLowerCase() === 'c') { clearAll(); }
      updateDisplay();
    });

    // Theme toggle (persists per session)
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('light');
      try { sessionStorage.setItem('theme', document.body.classList.contains('light') ? 'light' : 'dark'); } catch {}
    });
    (function initTheme(){
      try { if (sessionStorage.getItem('theme') === 'light') document.body.classList.add('light'); } catch {}
      updateDisplay();
    })();