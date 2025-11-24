import { URL_LOCAL } from "./config.js";

const token = localStorage.getItem("token");
if (!token) window.location.href = "/index.html";

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.clear();
  window.location.href = "/index.html";
});

// Decode JWT
function parseJwt(token) {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch (e) {
    return null;
  }
}

const user = parseJwt(token);
const userId = user?.id;
document.getElementById("userDisplayName").textContent =
  user?.displayName || "User";
const params = new URLSearchParams(window.location.search);
const projectId = params.get("projectId");

// DOM
const projectNameEl = document.getElementById("projectName");
const tasksListEl = document.getElementById("tasksList");
const membersListEl = document.getElementById("membersList");
const assignedToSelect = document.getElementById("assignedToSelect");
const notificationsListEl = document.getElementById("notificationsList");
let projectMembers = [];
let isLeader = false;
const statusColors = {
  todo: "btn-secondary",
  doing: "btn-warning",
  review: "btn-info",
  done: "btn-success",
};
function createStatusButtons(task, members) {
  const statuses = ["todo", "doing", "review", "done"];
  const container = document.createElement("div");
  container.className = "d-flex gap-1";

  const currentIdx = statuses.indexOf(task.status);

  // Lấy leaderId từ projectMembers
  const leader = members.find((m) => m.role === "leader");
  const leaderId = leader?.userId?._id || leader?.userId;

  statuses.forEach((s, idx) => {
    const btn = document.createElement("button");
    btn.textContent = s.toUpperCase();
    btn.className = `btn btn-sm ${
      idx === currentIdx ? statusColors[s] : "btn-light"
    }`;

    // Disable button nếu không phải leader hoặc chưa tới nút này
    if (!isLeader) {
      if (s === "done") btn.disabled = true;
      else if (task.assignedTo?._id !== userId) btn.disabled = true;
    }
    if (idx <= currentIdx && s !== task.status) btn.disabled = true;

    btn.addEventListener("click", async () => {
      if (!isLeader && s === "done") return;
      if (!isLeader && task.assignedTo?._id !== userId) return;
      if (idx <= currentIdx) return;

      try {
        const res = await fetch(`${URL_LOCAL}/api/tasks/${task._id}/status`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: s }),
        });
        if (!res.ok) {
          const text = await res.text();
          return alert("Error updating status: " + text);
        }
        await res.json();

        // Nếu lên Review, gửi thông báo tới leader
        if (s === "review" && !isLeader && leaderId) {
          await fetch(`${URL_LOCAL}/api/notifications`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              taskId: task._id,
              userId: leaderId,
              message: `${user.displayName} đã gửi task "${task.title}" lên REVIEW`,
            }),
          });
        }

        loadTasks(); // load lại tasks sau khi update
      } catch (err) {
        console.error(err);
        alert("Failed to update status");
      }
    });

    container.appendChild(btn);
  });

  return container;
}

async function loadProject() {
  try {
    const res = await fetch(`${URL_LOCAL}/api/projects/${projectId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const project = await res.json();
    projectNameEl.textContent = project.name || "Project Details";
  } catch (err) {
    console.error(err);
  }
}

async function loadMembers() {
  membersListEl.innerHTML = "";
  assignedToSelect.innerHTML = `<option value="">-- Unassigned --</option>`;

  try {
    const res = await fetch(
      `${URL_LOCAL}/api/project-members/project/${projectId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const data = await res.json();
    const members = Array.isArray(data)
      ? data
      : data.members || data.data || [];
    projectMembers = members;
    console.log("Members:", members);

    // SET isLeader trước khi render UI
    isLeader = members.some(
      (m) => (m.userId?._id || m.userId) == userId && m.role === "leader"
    );

    console.log("isLeader =", isLeader);

    // Render danh sách member
    members.forEach((m) => {
      const div = document.createElement("div");
      div.className =
        "list-group-item d-flex justify-content-between align-items-center";

      div.innerHTML = `
        ${m.userId.displayName} (${m.userId.email}) - <strong>${m.role}</strong>
        ${
          isLeader && m.role !== "leader"
            ? `<button class="btn btn-danger btn-sm remove-member" data-id="${m._id}">Remove</button>`
            : ""
        }
      `;

      membersListEl.appendChild(div);

      // Thêm vào AssignedTo Select
      assignedToSelect.innerHTML += `
        <option value="${m.userId._id}">${m.userId.displayName}</option>
      `;
    });

    // Remove member event
    document.querySelectorAll(".remove-member").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!confirm("Remove this member?")) return;
        const id = btn.dataset.id;
        const member = projectMembers.find((m) => m._id === btn.dataset.id);
        await fetch(
          `${URL_LOCAL}/api/project-members/${member.projectId}/${member.userId._id}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        loadMembers();
      });
    });
  } catch (err) {
    console.error(err);
  }
}

async function loadTasks() {
  tasksListEl.innerHTML = "";

  try {
    const res = await fetch(`${URL_LOCAL}/api/tasks?projectId=${projectId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    const tasks = Array.isArray(data) ? data : data.tasks || [];

    if (!tasks.length) {
      tasksListEl.innerHTML = "<p>No tasks</p>";
      return;
    }

    tasks.forEach((task) => {
      const div = document.createElement("div");
      div.className =
        "list-group-item mb-2 border rounded p-2 d-flex justify-content-between align-items-start flex-column flex-md-row";

      // Left: Title, description, info
      const left = document.createElement("div");
      left.innerHTML = `
        <h6 class="mb-1">${task.title}</h6>
        <p class="mb-1">${task.description || ""}</p>
        <small>Priority: <strong>${task.priority}</strong> | Assigned to: ${
        task.assignedTo?.displayName || "None"
      }</small><br/>
        <small>Deadline: ${
          task.deadline ? new Date(task.deadline).toLocaleDateString() : "N/A"
        }</small>
      `;

      // Nút status
      left.appendChild(createStatusButtons(task, projectMembers));
      div.appendChild(left);

      // Right: Edit/Delete button nếu leader hoặc assigned user
      if (isLeader || task.assignedTo?._id === userId) {
        const right = document.createElement("div");
        right.className = "mt-2 mt-md-0 d-flex gap-1";

        // Edit button
        const editBtn = document.createElement("button");
        editBtn.className = "btn btn-warning btn-sm";
        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", () => {
          const modalEl = document.getElementById("taskModal");
          const modal = new bootstrap.Modal(modalEl);
          modal.show();

          const f = document.getElementById("taskForm");
          f.title.value = task.title;
          f.description.value = task.description || "";
          f.deadline.value = task.deadline
            ? new Date(task.deadline).toISOString().split("T")[0]
            : "";
          f.status.value = task.status;
          f.priority.value = task.priority;
          f.assignedTo.value = task.assignedTo?._id || "";

          f.dataset.editId = task._id; // Lưu taskId để submit biết là update
        });

        right.appendChild(editBtn);

        // Delete button nếu leader
        if (isLeader) {
          const delBtn = document.createElement("button");
          delBtn.className = "btn btn-danger btn-sm";
          delBtn.textContent = "Delete";

          delBtn.addEventListener("click", async () => {
            if (!confirm("Delete task?")) return;
            try {
              await fetch(`${URL_LOCAL}/api/tasks/${task._id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
              });
              loadTasks(); // reload tasks sau khi xóa
            } catch (err) {
              console.error(err);
              alert("Failed to delete task");
            }
          });

          right.appendChild(delBtn);
        }

        div.appendChild(right);
      }

      tasksListEl.appendChild(div);
    });
  } catch (err) {
    console.error(err);
    tasksListEl.innerHTML = "<p>Error loading tasks</p>";
  }
}

document.getElementById("addTaskBtn").addEventListener("click", () => {
  if (!isLeader) return alert("Only leader can add tasks");

  new bootstrap.Modal(document.getElementById("taskModal")).show();
});

document.getElementById("taskForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;

  const body = {
    projectId,
    title: f.title.value,
    description: f.description.value,
    deadline: f.deadline.value,
    status: f.status.value,
    priority: f.priority.value,
    assignedTo: f.assignedTo.value || null,
    createdBy: userId,
  };

  const editId = f.dataset.editId;

  try {
    let res;
    if (editId) {
      // Edit task -> PUT
      res = await fetch(`${URL_LOCAL}/api/tasks/${editId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
    } else {
      // Create new task -> POST
      res = await fetch(`${URL_LOCAL}/api/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
    }

    const result = await res.json();
    if (!res.ok) return alert(result.message);

    bootstrap.Modal.getInstance(document.getElementById("taskModal")).hide();
    f.reset();
    delete f.dataset.editId; // Xóa id sau khi edit
    loadTasks();
  } catch (err) {
    console.error(err);
    alert("Error saving task");
  }
});

document.getElementById("addMemberBtn").addEventListener("click", () => {
  if (!isLeader) return alert("Only leader can add members");

  new bootstrap.Modal(document.getElementById("memberModal")).show();
});

document.getElementById("memberForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    projectId,
    email: e.target.email.value,
    role: e.target.role.value,
  };

  const res = await fetch(`${URL_LOCAL}/api/project-members`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok) return alert(data.message);

  bootstrap.Modal.getInstance(document.getElementById("memberModal")).hide();
  e.target.reset();
  loadMembers();
});

async function loadNotifications() {
  if (!isLeader) return;

  notificationsListEl.innerHTML = ""; // clear cũ
  try {
    const res = await fetch(`${URL_LOCAL}/api/notifications/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const notifs = await res.json();

    notifs.forEach((n) => {
      const div = document.createElement("div");
      div.className = "alert alert-info mt-1";
      div.textContent = n.message;

      // Thêm nút đánh dấu đã đọc
      const markReadBtn = document.createElement("button");
      markReadBtn.textContent = "X";
      markReadBtn.className = "btn btn-sm btn-danger ms-2";
      markReadBtn.addEventListener("click", async () => {
        await fetch(`${URL_LOCAL}/api/notifications/${n._id}/read`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        });
        loadNotifications();
      });

      div.appendChild(markReadBtn);
      notificationsListEl.appendChild(div);
    });
  } catch (err) {
    console.error(err);
  }
}

// Init
loadProject();
loadMembers();
loadTasks().then(loadNotifications);
