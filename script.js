let habits = [
  { id: 1, name: "Drink Water", emoji: "💧", completedDates: [] },
  { id: 2, name: "Read a Book", emoji: "📚", completedDates: [] },
  { id: 3, name: "Go for a Run", emoji: "🏃", completedDates: [] },
  { id: 4, name: "Meditate", emoji: "🧘", completedDates: [] },
  { id: 5, name: "Sleep Early", emoji: "😴", completedDates: [] }
];

let selectedEmoji = "💧";

let currentFilter = "all";

let backupQuotes = [
  { quote: "Small steps every day add up to big results.", author: "Unknown" },
  { quote: "We are what we repeatedly do.", author: "Will Durant" },
  { quote: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" }
];

function getToday() {
  return new Date().toLocaleDateString("en-CA");
}

function saveHabits() {
  try {
    localStorage.setItem("habits", JSON.stringify(habits));
  } catch (error) {
    console.log("Could not save habits");
  }
}

function loadHabits() {
  try {
    let saved = localStorage.getItem("habits");
    if (saved) {
      habits = JSON.parse(saved);
    }
  } catch (error) {
    console.log("Could not load habits");
  }
}
function getDateString(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString("en-CA");
}

function calculateStreak(completedDates) {
  let streak = 0;
  let daysAgo = 0;

  if (!completedDates.includes(getDateString(0))) {
    daysAgo = 1;
  }

  while (completedDates.includes(getDateString(daysAgo))) {
    streak = streak + 1;
    daysAgo = daysAgo + 1;
  }

  return streak;
}

function getDayPercent(date) {
  if (habits.length === 0) {
    return 0;
  }

  let doneCount = habits.filter(habit => habit.completedDates.includes(date)).length;
  return Math.round((doneCount / habits.length) * 100);
}

function renderStats() {
  let best = 0;
  habits.forEach(habit => {
    let streak = calculateStreak(habit.completedDates);
    if (streak > best) {
      best = streak;
    }
  });
  document.getElementById("bestStreak").textContent = best + " days";

  let doneThisWeek = 0;
  for (let i = 0; i < 7; i++) {
    let date = getDateString(i);
    doneThisWeek = doneThisWeek + habits.filter(habit => habit.completedDates.includes(date)).length;
  }

  let weekPercent = 0;
  if (habits.length > 0) {
    weekPercent = Math.round((doneThisWeek / (habits.length * 7)) * 100);
  }
  document.getElementById("thisWeek").textContent = weekPercent + "%";
}

function renderChart() {
  let html = "";

  for (let i = 6; i >= 0; i--) {
    let d = new Date();
    d.setDate(d.getDate() - i);
    let dayName = d.toLocaleDateString("en-US", { weekday: "short" });
    let percent = getDayPercent(getDateString(i));

    let todayClass = "";
    if (i === 0) {
      todayClass = "today";
    }

    html = html + `
      <div class="bar-box ${todayClass}">
        <p class="bar-percent">${percent}%</p>
        <div class="bar-track">
          <div class="bar" style="height: ${percent}%"></div>
        </div>
        <p class="bar-label">${dayName}</p>
      </div>
    `;
  }

  document.getElementById("chart").innerHTML = html;
}

function getFilteredHabits() {
  let today = getToday();

  if (currentFilter === "done") {
    return habits.filter(habit => habit.completedDates.includes(today));
  }
  if (currentFilter === "pending") {
    return habits.filter(habit => !habit.completedDates.includes(today));
  }
  return habits;
}

function setFilter(filter, button) {
  currentFilter = filter;

  let allButtons = document.querySelectorAll(".filter-btn");
  allButtons.forEach(btn => btn.classList.remove("active"));

  button.classList.add("active");
  render();
}

function createHabitCard(habit) {
  let isDone = habit.completedDates.includes(getToday());

  let buttonText = "Complete";
  let buttonClass = "";
  if (isDone) {
    buttonText = "Done ✓";
    buttonClass = "done";
  }

  return `
    <div class="card">
      <p class="emoji">${habit.emoji}</p>
      <h3>${habit.name}</h3>
      <p class="streak">🔥 ${calculateStreak(habit.completedDates)} days</p>
      <button class="${buttonClass}" onclick="toggleHabit(${habit.id})">${buttonText}</button>
      <button class="delete" onclick="deleteHabit(${habit.id})">Delete</button>
    </div>
  `;
}

function render() {
  let box = document.getElementById("habits");
  let shownHabits = getFilteredHabits();

  if (habits.length === 0) {
    box.innerHTML = `<p class="empty">No habits yet. Add your first one above! 🌱</p>`;
  } else if (shownHabits.length === 0) {
    box.innerHTML = `<p class="empty">No habits here right now.</p>`;
  } else {
    box.innerHTML = shownHabits.map(createHabitCard).join("");
  }

  let doneCount = habits.filter(habit => habit.completedDates.includes(getToday())).length;
  document.getElementById("doneToday").textContent = doneCount + "/" + habits.length;

  renderStats();
  renderChart();
}
function pickEmoji(button) {
  selectedEmoji = button.textContent;

  let allButtons = document.querySelectorAll(".emoji-btn");
  allButtons.forEach(btn => btn.classList.remove("selected"));

  button.classList.add("selected");
}

function addHabit() {
  let input = document.getElementById("habitInput");
  let message = document.getElementById("message");
  let name = input.value.trim();

  if (name === "") {
    message.textContent = "Please type a habit name.";
    return;
  }

  let alreadyThere = habits.some(habit => habit.name.toLowerCase() === name.toLowerCase());
  if (alreadyThere) {
    message.textContent = "You already have this habit.";
    return;
  }

  habits.push({
    id: Date.now(),
    name: name,
    emoji: selectedEmoji,
    completedDates: []
  });

  input.value = "";
  message.textContent = "";
  saveHabits();
  render();
}

function toggleHabit(id) {
  let today = getToday();
  let habit = habits.find(habit => habit.id === id);

  if (habit.completedDates.includes(today)) {
    habit.completedDates = habit.completedDates.filter(date => date !== today);
  } else {
    habit.completedDates.push(today);
  }

  saveHabits();
  render();
}

function deleteHabit(id) {
  if (confirm("Delete this habit?")) {
    habits = habits.filter(habit => habit.id !== id);
    saveHabits();
    render();
  }
}

async function loadQuote() {
  let quoteText = document.getElementById("quote");
  quoteText.textContent = "Loading...";

  try {
    let response = await fetch("https://dummyjson.com/quotes/random");
    let data = await response.json();
    quoteText.textContent = `"${data.quote}" — ${data.author}`;
  } catch (error) {
    let randomNumber = Math.floor(Math.random() * backupQuotes.length);
    let backup = backupQuotes[randomNumber];
    quoteText.textContent = `"${backup.quote}" — ${backup.author}`;
  }
}
document.getElementById("habitInput").addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addHabit();
  }
});

loadHabits();
render();
loadQuote();
