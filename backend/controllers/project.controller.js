import Project from "../models/project.model.js";
import ProjectMember from "../models/projectMember.model.js";
export const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find();
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    const ownerId = req.user.id; // từ token

    if (!name)
      return res.status(400).json({ message: "Project name is required" });

    const project = new Project({ name, description, ownerId });
    const saved = await project.save();

    // thêm creator vào ProjectMember
    const member = new ProjectMember({
      projectId: saved._id,
      userId: ownerId,
      role: "leader",
    });
    await member.save();

    res.status(201).json({ message: "Project created", project: saved });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { status, name, description } = req.body; 
    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      { name, description, ...(status && { status }) },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Project not found" });
    res.json({ message: "Project updated", project: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Project not found" });
    res.json({ message: "Project deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
