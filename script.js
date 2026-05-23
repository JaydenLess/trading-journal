let trades = JSON.parse(localStorage.getItem("trades")) || [];

const tradeForm = document.getElementById("tradeForm");
const tradeTable = document.getElementById("tradeTable");

const totalPL = document.getElementById("totalPL");
const totalTrades = document.getElementById("totalTrades");
const winRate = document.getElementById("winRate");
const bestTrade = document.getElementById("bestTrade");
const worstTrade = document.getElementById("worstTrade");
const averageWin = document.getElementById("averageWin");
const averageLoss = document.getElementById("averageLoss");
const goalPercent = document.getElementById("goalPercent");

const goalInput = document.getElementById("goalInput");
const progressFill = document.getElementById("progressFill");
const goalText = document.getElementById("goalText");

let monthlyGoal = Number(localStorage.getItem("monthlyGoal")) || 0;

goalInput.value = monthlyGoal || "";

goalInput.addEventListener("input", function() {
  monthlyGoal = Number(goalInput.value);
  localStorage.setItem("monthlyGoal", monthlyGoal);
  updateDashboard();
});

let equityChart;
let winLossChart;

function startCharts() {
  const equityCanvas = document.getElementById("equityChart");
  const winLossCanvas = document.getElementById("winLossChart");

  if (equityCanvas) {
    equityChart = new Chart(equityCanvas, {
      type: "line",
      data: {
        labels: [],
        datasets: [{
          label: "Account Growth",
          data: [],
          borderColor: "#22c55e",
          backgroundColor: "rgba(34, 197, 94, 0.1)",
          tension: 0.3,
          fill: true
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: "white"
            }
          }
        },
        scales: {
          x: {
            ticks: { color: "white" },
            grid: { color: "#2b2b2b" }
          },
          y: {
            ticks: { color: "white" },
            grid: { color: "#2b2b2b" }
          }
        }
      }
    });
  }

  if (winLossCanvas) {
    winLossChart = new Chart(winLossCanvas, {
      type: "doughnut",
      data: {
        labels: ["Wins", "Losses"],
        datasets: [{
          data: [0, 0],
          backgroundColor: ["#22c55e", "#ef4444"],
          borderColor: "#161616"
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: "white"
            }
          }
        }
      }
    });
  }
}

function loadTrades() {
  tradeTable.innerHTML = "";

  trades.forEach(trade => {
    addTradeToTable(trade);
  });

  updateDashboard();
}

tradeForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const asset = document.getElementById("asset").value;
  const type = document.getElementById("type").value;
  const entry = Number(document.getElementById("entry").value);
  const exit = Number(document.getElementById("exit").value);
  const date = document.getElementById("date").value;
  const quantity = Number(document.getElementById("quantity").value);
  const psychology = document.getElementById("psychology").value;
  const strategy = document.getElementById("strategy").value;
  const notes = document.getElementById("notes").value;

  let profitLoss;

  if (type === "Buy") {
    profitLoss = (exit - entry) * quantity;
  } else {
    profitLoss = (entry - exit) * quantity;
  }

  const trade = {
    date,
    asset,
    type,
    entry,
    exit,
    quantity,
    psychology,
    strategy,
    notes,
    profitLoss
  };

  trades.push(trade);

  saveTrades();
  loadTrades();

  tradeForm.reset();
});

function addTradeToTable(trade) {
  const row = document.createElement("tr");

  const plClass = trade.profitLoss >= 0 ? "profit-text" : "loss-text";

  row.innerHTML = `
    <td>${trade.date}</td>
    <td>${trade.asset}</td>
    <td>${trade.type}</td>
    <td>${trade.entry}</td>
    <td>${trade.exit}</td>
    <td class="${plClass}">$${trade.profitLoss.toFixed(2)}</td>
    <td>${trade.psychology}</td>
    <td>${trade.strategy}</td>
    <td>
      <button class="notes-btn">View</button>
    </td>
    <td>
      <button class="delete-btn">Delete</button>
    </td>
  `;

  row.querySelector(".notes-btn").addEventListener("click", function() {
    alert(trade.notes || "No notes added for this trade.");
  });

  row.querySelector(".delete-btn").addEventListener("click", function() {
    trades = trades.filter(t => t !== trade);
    saveTrades();
    loadTrades();
  });

  tradeTable.appendChild(row);
}

function updateDashboard() {
  const total = trades.reduce((sum, trade) => sum + trade.profitLoss, 0);

  const winsOnly = trades.filter(trade => trade.profitLoss > 0);
  const lossesOnly = trades.filter(trade => trade.profitLoss < 0);

  const wins = winsOnly.length;
  const losses = lossesOnly.length;

  const best = winsOnly.length > 0
    ? Math.max(...winsOnly.map(trade => trade.profitLoss))
    : 0;

  const worst = lossesOnly.length > 0
    ? Math.min(...lossesOnly.map(trade => trade.profitLoss))
    : 0;

  const avgWin = winsOnly.length > 0
    ? winsOnly.reduce((sum, trade) => sum + trade.profitLoss, 0) / winsOnly.length
    : 0;

  const avgLoss = lossesOnly.length > 0
    ? lossesOnly.reduce((sum, trade) => sum + trade.profitLoss, 0) / lossesOnly.length
    : 0;

  totalPL.textContent = `$${total.toFixed(2)}`;
  totalTrades.textContent = trades.length;

  winRate.textContent = trades.length > 0
    ? `${((wins / trades.length) * 100).toFixed(0)}%`
    : "0%";

  bestTrade.textContent = `$${best.toFixed(2)}`;
  worstTrade.textContent = `$${worst.toFixed(2)}`;
  averageWin.textContent = `$${avgWin.toFixed(2)}`;
  averageLoss.textContent = `$${avgLoss.toFixed(2)}`;

  totalPL.className = total >= 0 ? "profit-text" : "loss-text";
  worstTrade.className = worst < 0 ? "loss-text" : "";
  averageWin.className = "profit-text";
  averageLoss.className = avgLoss < 0 ? "loss-text" : "";

  const progress = monthlyGoal > 0
    ? Math.min((total / monthlyGoal) * 100, 100)
    : 0;

  const safeProgress = Math.max(progress, 0);

  progressFill.style.width = `${safeProgress}%`;
  goalPercent.textContent = `${safeProgress.toFixed(0)}%`;
  goalText.textContent = `$${total.toFixed(2)} / $${monthlyGoal.toFixed(2)}`;

  updateCharts(wins, losses);
}

function updateCharts(wins, losses) {
  if (equityChart) {
    let runningTotal = 0;

    const equityData = trades.map(trade => {
      runningTotal += trade.profitLoss;
      return runningTotal;
    });

    equityChart.data.labels = trades.map((trade, index) => `Trade ${index + 1}`);
    equityChart.data.datasets[0].data = equityData;
    equityChart.update();
  }

  if (winLossChart) {
    winLossChart.data.datasets[0].data = [wins, losses];
    winLossChart.update();
  }
}

function saveTrades() {
  localStorage.setItem("trades", JSON.stringify(trades));
}

startCharts();
loadTrades();