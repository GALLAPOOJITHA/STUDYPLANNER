let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

window.onload = () => {
  displayTasks();
  updateProgress();
  checkReminders(); // check on page load

  // auto check every 1 minute
  setInterval(checkReminders, 60000);
};

function addTask() {
  const title = document.getElementById("title").value;
  const deadline = document.getElementById("deadline").value;

  if (!title || !deadline) {
    alert("Please fill all fields!");
    return;
  }

  const task = {
    id: Date.now(),
    title,
    deadline,
    completed: false,
    reminded: false // new flag to prevent repeat alerts
  };

  tasks.push(task);
  localStorage.setItem("tasks", JSON.stringify(tasks));
  displayTasks();
  updateProgress();

  document.getElementById("title").value = "";
  document.getElementById("deadline").value = "";
}

function displayTasks() {
  const taskList = document.getElementById("taskList");
  taskList.innerHTML = "";

  // Sort by deadline
  tasks.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  tasks.forEach(task => {
    if (currentFilter === "completed" && !task.completed) return;
    if (currentFilter === "pending" && task.completed) return;

    const li = document.createElement("li");

    // Status classes
    let statusClass = task.completed ? "completed" : "pending";
    if (!task.completed && new Date(task.deadline) < new Date()) {
      statusClass = "overdue";
    }

    li.className = statusClass;

    li.innerHTML = `
      <span>${task.title} (Due: ${task.deadline})</span>
      <div>
        <button onclick="toggleComplete(${task.id})">✔</button>
        <button onclick="deleteTask(${task.id})">❌</button>
      </div>
    `;

    taskList.appendChild(li);
  });
}

function toggleComplete(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  localStorage.setItem("tasks", JSON.stringify(tasks));
  displayTasks();
  updateProgress();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  localStorage.setItem("tasks", JSON.stringify(tasks));
  displayTasks();
  updateProgress();
}

function filterTasks(type) {
  currentFilter = type;
  displayTasks();
}

function updateProgress() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById("progressFill").style.width = percent + "%";
  document.getElementById("progressText").textContent = percent + "%";
}

/* 🔔 Reminders */
function checkReminders() {
  const today = new Date().toISOString().split("T")[0];

  tasks.forEach(task => {
    if (!task.completed && !task.reminded) {
      if (task.deadline === today) {
        alert(`⏰ Reminder: "${task.title}" is due TODAY!`);
        task.reminded = true;
      } else if (new Date(task.deadline) < new Date(today)) {
        alert(`⚠️ ALERT: "${task.title}" is OVERDUE!`);
        task.reminded = true;
      }
    }
  });

  localStorage.setItem("tasks", JSON.stringify(tasks));
}
