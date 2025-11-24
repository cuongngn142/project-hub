import Task from "../models/task.model.js";
import Project from "../models/project.model.js";
import ProjectMember from "../models/projectMember.model.js";
// Lấy tất cả task (có thể filter theo project)
export const getAllTasks = async (req, res) => {
  try {
    const { projectId } = req.query;
    const userId = req.user.id;

    let filter = {};
    if (projectId) filter.projectId = projectId;

    // Lấy role của user trong project
    const membership = await ProjectMember.findOne({ projectId, userId });
    const isLeader = membership?.role === "leader";

    if (!isLeader) {
      // member chỉ xem task assignedTo mình
      filter.assignedTo = userId;
    }

    const tasks = await Task.find(filter)
      .populate("projectId", "name")
      .populate("assignedTo", "displayName email")
      .populate("createdBy", "displayName email")
      .populate("updatedBy", "displayName email");

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Lấy task theo id
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("projectId", "name")
      .populate("assignedTo", "displayName email")
      .populate("createdBy", "displayName email")
      .populate("updatedBy", "displayName email");
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Tạo task mới
export const createTask = async (req, res) => {
  try {
    const {
      projectId,
      title,
      description,
      assignedTo,
      status,
      priority,
      deadline,
      createdBy,
    } = req.body;

    // Check project tồn tại
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const task = new Task({
      projectId,
      title,
      description,
      assignedTo,
      status,
      priority,
      deadline,
      createdBy,
      updatedBy: createdBy,
    });

    const saved = await task.save();
    res.status(201).json({ message: "Task created", task: saved });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cập nhật task
export const updateTask = async (req, res) => {
  try {
    const {
      title,
      description,
      assignedTo,
      status,
      priority,
      deadline,
      updatedBy,
    } = req.body;

    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, assignedTo, status, priority, deadline, updatedBy },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Task not found" });

    res.json({ message: "Task updated", task: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Xóa task
export const deleteTask = async (req, res) => {
  try {
    const deleted = await Task.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted", task: deleted });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Lấy tất cả task của một user
export const getTasksByUser = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.params.userId })
      .populate("projectId", "name")
      .populate("assignedTo", "displayName email")
      .populate("createdBy", "displayName email");
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const task = await Task.findById(req.params.id).populate("projectId");

    if (!task) return res.status(404).json({ message: "Task not found" });

    // Optional: validate status sequence (todo -> doing -> review -> done)
    const statuses = ["todo", "doing", "review", "done"];
    const currentIdx = statuses.indexOf(task.status);
    const newIdx = statuses.indexOf(status);
    if (newIdx < currentIdx)
      return res.status(400).json({ message: "Cannot move back status" });

    task.status = status;
    await task.save();

    // TODO: emit notification to leader via socket.io (if implemented)
    // io.to(task.projectId.leaderId).emit('task-status-updated', { taskId: task._id, status });

    res.json({ message: "Status updated", task });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
