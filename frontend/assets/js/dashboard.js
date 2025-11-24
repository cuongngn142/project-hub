import { URL_LOCAL } from "./config.js";

const token = localStorage.getItem("token");
if (!token) window.location.href = "/index.html";

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.clear();
  window.location.href = "/index.html";
});

// Lấy userId từ token
function parseJwt(token) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch (e) {
    return null;
  }
}
const user = parseJwt(token);
const userId = user?.id;
console.log(user);
document.getElementById("userDisplayName").textContent =
  user?.displayName || "User";

// Load projects
async function loadProjects() {
  const container = document.getElementById("projectsList");
  if (!container) return;

  try {
    const res = await fetch(`${URL_LOCAL}/api/project-members/user/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    const projects = Array.isArray(data.projects) ? data.projects : [];

    container.innerHTML = "";
    if (projects.length === 0) {
      container.innerHTML = "<p>No projects found</p>";
      return;
    }

    projects.forEach((pm) => {
      const project = pm.projectId;
      if (!project) return;

      const isLeader = pm.role === "leader";

      // Tạo status buttons nếu là leader
      let statusButtons = "";
      if (isLeader) {
        statusButtons = ["active", "completed", "archived"]
          .map((s) => {
            const isCurrent = project.status === s;
            const btnClass = isCurrent
              ? "btn btn-sm btn-primary"
              : `btn btn-sm btn-outline-${
                  s === "active"
                    ? "success"
                    : s === "completed"
                    ? "secondary"
                    : "warning"
                }`;
            return `<button class="${btnClass} status-btn" data-id="${project._id}" data-status="${s}">${s}</button>`;
          })
          .join(" ");
        statusButtons = `<div class="d-flex gap-1 mt-2">${statusButtons}</div>`;
      }

      const div = document.createElement("div");
      div.classList.add("col-md-4", "mb-3");
      div.innerHTML = `
        <div class="card p-3">
          <h5>${project.name}</h5>
          <p>${project.description || ""}</p>
          <p>Leader: ${pm.role === "leader" ? "You" : "Other"} </p>
          <p>Created: ${new Date(project.createdAt).toLocaleString()}</p>
          <p>Status: <span class="badge bg-${
            project.status === "active"
              ? "success"
              : project.status === "completed"
              ? "secondary"
              : "warning"
          }">${project.status || "active"}</span></p>

          ${statusButtons}

          <div class="d-flex justify-content-between mt-2">
            <a href="/pages/project.html?projectId=${
              project._id
            }" class="btn btn-primary btn-sm">View Details</a>
            ${
              isLeader
                ? `<div>
           <button class="btn btn-warning btn-sm edit-btn" data-id="${
             project._id
           }" data-name="${project.name}" data-desc="${
                    project.description || ""
                  }">Edit</button>
           <button class="btn btn-danger btn-sm delete-btn" data-id="${
             project._id
           }">Delete</button>
         </div>`
                : ""
            }
          </div>
        </div>
      `;
      container.appendChild(div);
    });

    // Xử lý xóa project (leader)
    document.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const id = e.target.dataset.id;
        if (!confirm("Delete this project?")) return;

        try {
          const res = await fetch(`${URL_LOCAL}/api/projects/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) loadProjects();
        } catch (err) {
          console.error(err);
          alert("Error deleting project");
        }
      });
    });

    // Xử lý đổi status (leader)
    document.querySelectorAll(".status-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const projectId = e.target.dataset.id;
        const status = e.target.dataset.status;

        try {
          const res = await fetch(`${URL_LOCAL}/api/projects/${projectId}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ status }),
          });

          if (!res.ok) {
            const err = await res.json();
            alert(err.message || "Error updating status");
            return;
          }

          // Cập nhật UI ngay, không reload toàn bộ
          const allBtns = btn.parentElement.querySelectorAll(".status-btn");
          allBtns.forEach((b) => {
            b.classList.remove("btn-primary");
            const s = b.dataset.status;
            b.classList.add(
              s === "active"
                ? "btn-outline-success"
                : s === "completed"
                ? "btn-outline-secondary"
                : "btn-outline-warning"
            );
          });

          btn.classList.remove(
            "btn-outline-success",
            "btn-outline-secondary",
            "btn-outline-warning"
          );
          btn.classList.add("btn-primary");

          // Cập nhật badge status
          const badge = btn.closest(".card").querySelector(".badge");
          badge.textContent = status;
          badge.className = `badge bg-${
            status === "active"
              ? "success"
              : status === "completed"
              ? "secondary"
              : "warning"
          }`;
        } catch (err) {
          console.error(err);
          alert("Error updating status");
        }
      });
    });
  } catch (err) {
    console.error("Failed to load projects:", err);
    container.innerHTML = "<p>Error loading projects</p>";
  }
}

// Show edit modal
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("edit-btn")) {
    const btn = e.target;
    const id = btn.dataset.id;
    const name = btn.dataset.name;
    const desc = btn.dataset.desc;

    document.getElementById("editProjectId").value = id;
    document.getElementById("editProjectName").value = name;
    document.getElementById("editProjectDesc").value = desc;

    const modal = new bootstrap.Modal(
      document.getElementById("editProjectModal")
    );
    modal.show();
  }
});

// Submit edit project
document
  .getElementById("editProjectForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("editProjectId").value;
    const name = document.getElementById("editProjectName").value;
    const description = document.getElementById("editProjectDesc").value;

    try {
      const res = await fetch(`${URL_LOCAL}/api/projects/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, description }),
      });

      const result = await res.json();
      if (!res.ok) {
        alert(result.message || "Failed to update project");
        return;
      }

      loadProjects();
      const modalEl = document.getElementById("editProjectModal");
      const modal = bootstrap.Modal.getInstance(modalEl);
      modal.hide();
    } catch (err) {
      console.error(err);
      alert("Error updating project");
    }
  });

// Initial load
document.addEventListener("DOMContentLoaded", () => {
  loadProjects();
});

// Open create project modal
document.getElementById("createProjectBtn").addEventListener("click", () => {
  const modal = new bootstrap.Modal(document.getElementById("projectModal"));
  modal.show();
});

// Submit create project
document.getElementById("projectForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = {
    name: formData.get("name"),
    description: formData.get("description"),
  };

  try {
    const res = await fetch(`${URL_LOCAL}/api/projects`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) {
      alert(result.message || "Failed to create project");
      return;
    }

    loadProjects();
    const modalEl = document.getElementById("projectModal");
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal.hide();
    e.target.reset();
  } catch (err) {
    console.error(err);
    alert("Error creating project");
  }
});
