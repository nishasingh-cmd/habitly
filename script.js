let habits = [
  { id: 1, name: "Drink Water", emoji: "💧", completedDates: [] },
  { id: 2, name: "Read a Book", emoji: "📚", completedDates: [] },
  { id: 3, name: "Go for a Run", emoji: "🏃", completedDates: [] },
  { id: 4, name: "Meditate", emoji: "🧘", completedDates: [] },
  { id: 5, name: "Sleep Early", emoji: "😴", completedDates: [] }
];

let selectedEmoji = "💧";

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
      <p class="streak">🔥 ${habit.completedDates.length} days</p>
      <button class="${buttonClass}" onclick="toggleHabit(${habit.id})">${buttonText}</button>
      <button class="delete" onclick="deleteHabit(${habit.id})">Delete</button>
    </div>
  `;
}

function render() {
  let box = document.getElementById("habits");

  if (habits.length === 0) {
    box.innerHTML = `<p class="empty">No habits yet. Add your first one above! 🌱</p>`;
  } else {
    box.innerHTML = habits.map(createHabitCard).join("");
  }

  let doneCount = habits.filter(habit => habit.completedDates.includes(getToday())).length;
  document.getElementById("doneToday").textContent = doneCount + "/" + habits.length;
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
