import { URL_LOCAL } from "./config.js";

const token = localStorage.getItem("token");
if (!token) window.location.href = "/pages/index.html";

const params = new URLSearchParams(window.location.search);
const projectId = params.get("projectId");

async function loadTasks() {
  try {
    const res = await fetch(`${URL_LOCAL}/api/tasks?projectId=${projectId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const tasks = await res.json();
    const container = document.getElementById("tasksList");
    container.innerHTML = "";
    tasks.forEach((task) => {
      const div = document.createElement("div");
      div.classList.add("col-md-4", "mb-3");
      div.innerHTML = `
        <div class="card p-3">
          <h5>${task.title}</h5>
          <p>${task.description || ""}</p>
          <p>Status: ${task.status}</p>
          <p>Priority: ${task.priority}</p>
        </div>
      `;
      container.appendChild(div);
    });
  } catch (err) {
    console.error(err);
  }
}

loadTasks();
