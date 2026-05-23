let trades = JSON.parse(localStorage.getItem("trades")) || [];

const totalWins = document.getElementById("totalWins");
const totalLosses = document.getElementById("totalLosses");
const bestStrategy = document.getElementById("bestStrategy");
const worstStrategy = document.getElementById("worstStrategy");

const strategyTable = document.getElementById("strategyTable");
const psychologyTable = document.getElementById("psychologyTable");

function calculateStats(groupKey) {
  const groups = {};

  trades.forEach(trade => {
    const key = trade[groupKey] || "Unknown";

    if (!groups[key]) {
      groups[key] = {
        trades: 0,
        wins: 0,
        losses: 0,
        totalPL: 0
      };
    }

    groups[key].trades++;
    groups[key].totalPL += trade.profitLoss;

    if (trade.profitLoss > 0) {
      groups[key].wins++;
    }

    if (trade.profitLoss < 0) {
      groups[key].losses++;
    }
  });

  return groups;
}

function displayStats() {
  const wins = trades.filter(trade => trade.profitLoss > 0).length;
  const losses = trades.filter(trade => trade.profitLoss < 0).length;

  totalWins.textContent = wins;
  totalLosses.textContent = losses;

  const strategyStats = calculateStats("strategy");
  const psychologyStats = calculateStats("psychology");

  displayTable(strategyTable, strategyStats);
  displayTable(psychologyTable, psychologyStats);

  updateBestAndWorstStrategy(strategyStats);
}

function displayTable(tableBody, stats) {
  tableBody.innerHTML = "";

  Object.keys(stats).forEach(key => {
    const item = stats[key];

    const winRate = item.trades > 0
      ? ((item.wins / item.trades) * 100).toFixed(0)
      : 0;

    const plClass = item.totalPL >= 0 ? "profit-text" : "loss-text";

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${key}</td>
      <td>${item.trades}</td>
      <td class="${plClass}">$${item.totalPL.toFixed(2)}</td>
      <td>${winRate}%</td>
    `;

    tableBody.appendChild(row);
  });
}

function updateBestAndWorstStrategy(strategyStats) {
  const strategies = Object.keys(strategyStats);

  if (strategies.length === 0) {
    bestStrategy.textContent = "None";
    worstStrategy.textContent = "None";
    return;
  }

  let best = strategies[0];
  let worst = strategies[0];

  strategies.forEach(strategy => {
    if (strategyStats[strategy].totalPL > strategyStats[best].totalPL) {
      best = strategy;
    }

    if (strategyStats[strategy].totalPL < strategyStats[worst].totalPL) {
      worst = strategy;
    }
  });

  bestStrategy.textContent = best;
  worstStrategy.textContent = worst;
}

displayStats();