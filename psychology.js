let trades = JSON.parse(localStorage.getItem("trades")) || [];

const bestMindset = document.getElementById("bestMindset");
const worstMindset = document.getElementById("worstMindset");
const disciplinedTrades = document.getElementById("disciplinedTrades");
const emotionalTrades = document.getElementById("emotionalTrades");
const psychologyBreakdown = document.getElementById("psychologyBreakdown");

function calculatePsychologyStats() {
  const stats = {};

  trades.forEach(trade => {
    const mindset = trade.psychology || "Unknown";

    if (!stats[mindset]) {
      stats[mindset] = {
        trades: 0,
        wins: 0,
        losses: 0,
        totalPL: 0
      };
    }

    stats[mindset].trades++;
    stats[mindset].totalPL += trade.profitLoss;

    if (trade.profitLoss > 0) {
      stats[mindset].wins++;
    }

    if (trade.profitLoss < 0) {
      stats[mindset].losses++;
    }
  });

  return stats;
}

function displayPsychologyStats() {
  const stats = calculatePsychologyStats();
  const mindsets = Object.keys(stats);

  if (mindsets.length === 0) {
    return;
  }

  let best = mindsets[0];
  let worst = mindsets[0];

  mindsets.forEach(mindset => {
    if (stats[mindset].totalPL > stats[best].totalPL) {
      best = mindset;
    }

    if (stats[mindset].totalPL < stats[worst].totalPL) {
      worst = mindset;
    }
  });

  bestMindset.textContent = best;
  worstMindset.textContent = worst;

  disciplinedTrades.textContent = trades.filter(
    trade => trade.psychology === "Disciplined"
  ).length;

  emotionalTrades.textContent = trades.filter(
    trade => trade.psychology !== "Disciplined"
  ).length;

  displayBreakdown(stats);
}

function displayBreakdown(stats) {
  psychologyBreakdown.innerHTML = "";

  Object.keys(stats).forEach(mindset => {
    const item = stats[mindset];

    const winRate = item.trades > 0
      ? ((item.wins / item.trades) * 100).toFixed(0)
      : 0;

    const plClass = item.totalPL >= 0 ? "profit-text" : "loss-text";

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${mindset}</td>
      <td>${item.trades}</td>
      <td>${item.wins}</td>
      <td>${item.losses}</td>
      <td class="${plClass}">$${item.totalPL.toFixed(2)}</td>
      <td>${winRate}%</td>
    `;

    psychologyBreakdown.appendChild(row);
  });
}

displayPsychologyStats();