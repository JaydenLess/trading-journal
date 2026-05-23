let trades = JSON.parse(localStorage.getItem("trades")) || [];

const monthlyGoalDisplay = document.getElementById("monthlyGoalDisplay");
const currentPL = document.getElementById("currentPL");
const goalProgress = document.getElementById("goalProgress");
const remainingGoal = document.getElementById("remainingGoal");

const goalInput = document.getElementById("goalInput");
const progressFill = document.getElementById("progressFill");
const goalText = document.getElementById("goalText");

const disciplinedCount = document.getElementById("disciplinedCount");
const emotionalCount = document.getElementById("emotionalCount");

let monthlyGoal = Number(localStorage.getItem("monthlyGoal")) || 0;

goalInput.value = monthlyGoal || "";

goalInput.addEventListener("input", function() {
  monthlyGoal = Number(goalInput.value);
  localStorage.setItem("monthlyGoal", monthlyGoal);
  updateGoals();
});

function updateGoals() {
  const total = trades.reduce((sum, trade) => sum + trade.profitLoss, 0);

  const progress = monthlyGoal > 0
    ? Math.min((total / monthlyGoal) * 100, 100)
    : 0;

  const safeProgress = Math.max(progress, 0);

  const remaining = Math.max(monthlyGoal - total, 0);

  monthlyGoalDisplay.textContent = `$${monthlyGoal.toFixed(2)}`;
  currentPL.textContent = `$${total.toFixed(2)}`;
  goalProgress.textContent = `${safeProgress.toFixed(0)}%`;
  remainingGoal.textContent = `$${remaining.toFixed(2)}`;

  progressFill.style.width = `${safeProgress}%`;
  goalText.textContent = `$${total.toFixed(2)} / $${monthlyGoal.toFixed(2)}`;

  currentPL.className = total >= 0 ? "profit-text" : "loss-text";

  disciplinedCount.textContent = trades.filter(
    trade => trade.psychology === "Disciplined"
  ).length;

  emotionalCount.textContent = trades.filter(
    trade => trade.psychology !== "Disciplined"
  ).length;
}

updateGoals();