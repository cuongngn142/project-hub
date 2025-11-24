import Task from "../models/task.model.js";
import ProjectMember from "../models/projectMember.model.js";

const authorizeProjectRole = (requiredRole) => async (req, res, next) => {
  try {
    // đảm bảo req.user đã có
    if (!req.user || !req.user.id)
      return res.status(401).json({ message: "Unauthorized" });

    const userId = req.user.id;

    let projectId = req.body?.projectId || req.query?.projectId;

    // Nếu route là Task (PUT /tasks/:id, DELETE /tasks/:id)
    if (!projectId && req.params.id && req.originalUrl.includes("/tasks")) {
      const task = await Task.findById(req.params.id);
      if (!task) return res.status(404).json({ message: "Task not found" });
      projectId = task.projectId;
    }

    // Nếu route là Project (PUT /projects/:id, DELETE /projects/:id)
    if (!projectId && req.params.id && req.originalUrl.includes("/projects")) {
      projectId = req.params.id;
    }

    if (!projectId)
      return res.status(400).json({ message: "ProjectId missing" });

    const member = await ProjectMember.findOne({ projectId, userId });
    if (!member)
      return res
        .status(403)
        .json({ message: "Only project members can access" });

    if (requiredRole && member.role !== requiredRole) {
      return res
        .status(403)
        .json({ message: `Only ${requiredRole} can perform this action` });
    }

    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

export default authorizeProjectRole;
