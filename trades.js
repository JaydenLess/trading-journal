let trades = JSON.parse(localStorage.getItem("trades")) || [];

const fullTradeTable = document.getElementById("fullTradeTable");

const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const psychologyFilter = document.getElementById("psychologyFilter");
const strategyFilter = document.getElementById("strategyFilter");

function displayTrades(filteredTrades) {
  fullTradeTable.innerHTML = "";

  filteredTrades.forEach(trade => {
    const row = document.createElement("tr");

    const plClass = trade.profitLoss >= 0 ? "profit-text" : "loss-text";

    row.innerHTML = `
      <td>${trade.date}</td>
      <td>${trade.asset}</td>
      <td>${trade.type}</td>
      <td>${trade.entry}</td>
      <td>${trade.exit}</td>
      <td>${trade.quantity}</td>
      <td class="${plClass}">$${trade.profitLoss.toFixed(2)}</td>
      <td>${trade.psychology}</td>
      <td>${trade.strategy}</td>
      <td>
        <button class="notes-btn">View</button>
      </td>
    `;

    row.querySelector(".notes-btn").addEventListener("click", function() {
      alert(trade.notes || "No notes added for this trade.");
    });

    fullTradeTable.appendChild(row);
  });
}

function filterTrades() {
  const searchText = searchInput.value.toLowerCase();
  const selectedType = typeFilter.value;
  const selectedPsychology = psychologyFilter.value;
  const selectedStrategy = strategyFilter.value;

  const filteredTrades = trades.filter(trade => {
    const matchesSearch = trade.asset.toLowerCase().includes(searchText);
    const matchesType = selectedType === "All" || trade.type === selectedType;
    const matchesPsychology =
      selectedPsychology === "All" || trade.psychology === selectedPsychology;
    const matchesStrategy =
      selectedStrategy === "All" || trade.strategy === selectedStrategy;

    return matchesSearch && matchesType && matchesPsychology && matchesStrategy;
  });

  displayTrades(filteredTrades);
}

searchInput.addEventListener("input", filterTrades);
typeFilter.addEventListener("change", filterTrades);
psychologyFilter.addEventListener("change", filterTrades);
strategyFilter.addEventListener("change", filterTrades);

displayTrades(trades);