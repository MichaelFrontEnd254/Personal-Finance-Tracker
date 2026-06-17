// Load data from localStorage, or default to an empty array if a new user
const savedTransactions = JSON.parse(localStorage.getItem('myTransactions'));

let financeState = {
  transactions: savedTransactions || [],
  filterCategory: 'all' // Useful for advanced filtering later!
};

// Helper function to sync with browser memory
function saveToStorage() {
  localStorage.setItem('myTransactions', JSON.stringify(financeState.transactions));
}

/*
function calculateFinancials() {
  const transactions = financeState.transactions;

  // 1.Total Income (All positive numbers added up)
  const income = transactions.filter(item => item.amount > 0).reduce((sum, item) => sum + item.amount, 0);


  // 2. Total Expenses (All negative numbers added up)
  const expense = transactions.filter(item => item.amount < 0).reduce((sum, item) => sum + item.amount, 0);

  // 3. Net Balance
  const balance = income + expense;

  // 4. Render the values to the Summary board
  document.getElementById('net-balance').textContent = `Ksh${balance.toFixed(2)}`;
  document.getElementById('total-income').textContent = `Ksh${income.toFixed(2)}`;
  document.getElementById('total-expense').textContent = `Ksh${Math.abs(expense).toFixed(2)}`;

  // Apply visual cues (e.g., if net balance is negative, make text red!)
  const balElement = document.getElementById('net-balance');

  if (balElement < 0) {
    balElement.style.color = '#ef4444';
  }
  else {
    balElement.style.color = '#10b981';
  }
}

// Delete fucntion / logic
function deleteTransaction(id) {
  // Keep everything EXCEPT the item we clicked delete on
  financeState.transactions = financeState.transactions.filter(item => item.id !== id);

  saveToStorage();
  updateUI();
}*/


function updateUI() {
  const transactions = financeState.transactions;
  //Currency formatter
  const currencyFormatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  // 1.Total Income (All positive numbers added up)
  const income = transactions.filter(item => item.amount > 0).reduce((sum, item) => sum + item.amount, 0);


  // 2. Total Expenses (All negative numbers added up)
  const expense = transactions.filter(item => item.amount < 0).reduce((sum, item) => sum + item.amount, 0);

  // 3. Net Balance
  const balance = income + expense;

  // DOM MANIPULATION: Paint the values to the Balance Board
  const balElement = document.getElementById('net-balance');
  const incomeElement = document.getElementById('total-income');
  const expenseElement = document.getElementById('total-expense');

  //To display the values
  if (balElement && incomeElement && expenseElement) {
    // .toFixed(2) ensures we always display cents (e.g., $50.00 instead of $50)
    balElement.textContent = `Ksh : ${balance.toFixed(2)}`;
    incomeElement.textContent = `Ksh +${income.toFixed(2)}`;

    // Math.abs() turns a negative number positive so we don't display "-$-50.00"
    expenseElement.textContent = `Ksh -${Math.abs(expense).toFixed(2)}`;

    // CONDITIONAL STYLING: Make net balance red if user is in debt
    if (balance < 0) {
      balElement.style.color = 'var(--danger)';
    }
    else if (balance > 0) {
      balElement.style.color = 'var(--success)';
    }
    else {
      balElement.style.color = 'var(--text-main)';
    }
  }

  // 4. Trigger the History List Renderer
  renderList();
}

function renderList() {
  const transactionList = document.getElementById('transaction-list');

  if (!transactionList) return;

  // 1. CLEAR: Clearing out the old HTML so we don't append duplicates
  transactionList.innerHTML = '';

  // 2. CHECK: If there are no transactions, show a friendly placeholder message
  if (financeState.transactions.length === 0) {
    transactionList.innerHTML = '<p class="text-muted" style="text-align: center; margin-top: 20px;">No transaction logged yet!</p>';
    return;
  }

  // 3. LOOP: Step through each transaction in our array backwards
  // (We use .reverse() to ensure the newest transactions appear at the top of the list)

  const displayArray = [...financeState.transactions].reverse();

  displayArray.forEach(transaction => {
    //Determin if it's income or expense to apply the correct style flags
    const isIncome = transaction.amount > 0;
    const typeClass = isIncome ? 'plus' : 'minus';
    const sign = isIncome ? '+' : '-';
    const date = new Date().toLocaleTimeString();

    //Dynamic list item string template
    const listItemHtml = `
    <li class="ledger-item ${typeClass}">
      <div class="item-details">
        <span class="item-text">${transaction.text}</span>
      </div>
      <div class="item-actions">
        <span class="item-amount" style="color: var(--${isIncome ? 'success' : 'danger'})">
          ${sign}${Math.abs(transaction.amount).toFixed(2)}
        </span>
        <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">×</button>
      </div>
    </li>`;

    //Show the list item into our html container
    transactionList.insertAdjacentHTML('beforeend', listItemHtml);
  });
}

window.deleteTransaction = function (id) {
  // Filter out the item that matches the ID we want to eliminate
  financeState.transactions = financeState.transactions.filter(item => item.id !== id);

  //  To sync our updated state straight into the browser memory
  saveToStorage();

  //Now to run the computation cycle again to refresh the board values and list layout
  updateUI();
}

updateUI();

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('transaction-form');
  const textInput = document.getElementById('text-input');
  const amountInput = document.getElementById('amount-input');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const text = textInput.value.trim();
      const amount = parseFloat(amountInput.value);

      if (!text || isNaN(amount) || amount === 0) {
        alert('Please enter a description and amount.');
        return;
      }

      const newTransaction = {
        id: Date.now(),
        text: text,
        amount: amount
      };

      financeState.transactions.push(newTransaction);
      saveToStorage();

      textInput.value = '';
      amountInput.value = '';

      updateUI();
    });
  }
});

const dateHolder = document.getElementById('date');

dateHolder.textContent = new Date().toLocaleDateString();
