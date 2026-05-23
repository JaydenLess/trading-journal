const clearTradesBtn = document.getElementById("clearTradesBtn");
const resetGoalBtn = document.getElementById("resetGoalBtn");
const exportBtn = document.getElementById("exportBtn");

clearTradesBtn.addEventListener("click", function() {
  const confirmClear = confirm("Are you sure you want to delete all trades? This cannot be undone.");

  if (confirmClear) {
    localStorage.removeItem("trades");
    alert("All trades have been cleared.");
  }
});

resetGoalBtn.addEventListener("click", function() {
  localStorage.removeItem("monthlyGoal");
  alert("Monthly goal has been reset.");
});

exportBtn.addEventListener("click", function() {
  const trades = JSON.parse(localStorage.getItem("trades")) || [];
  const monthlyGoal = Number(localStorage.getItem("monthlyGoal")) || 0;

  const data = {
    trades,
    monthlyGoal
  };

  const file = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const link = document.createElement("a");

  link.href = URL.createObjectURL(file);
  link.download = "foreverpaid-data.json";

  link.click();

  URL.revokeObjectURL(link.href);
});