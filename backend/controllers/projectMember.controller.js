import ProjectMember from "../models/projectMember.model.js";
import Project from "../models/project.model.js";
import User from "../models/user.model.js";

export const addMember = async (req, res) => {
  try {
    const { projectId, email, role } = req.body;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const existing = await ProjectMember.findOne({
      projectId,
      userId: user._id,
    });
    if (existing)
      return res.status(400).json({ message: "User already in project" });

    const member = new ProjectMember({ projectId, userId: user._id, role });
    await member.save();

    res.status(201).json({ message: "Member added", member });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const removeMember = async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    const deleted = await ProjectMember.findOneAndDelete({ projectId, userId });
    if (!deleted) return res.status(404).json({ message: "Member not found" });

    res.json({ message: "Member removed", member: deleted });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Lấy danh sách thành viên của project
export const getMembers = async (req, res) => {
  try {
    const { projectId } = req.params;
    const members = await ProjectMember.find({ projectId }).populate(
      "userId",
      "displayName email role"
    );
    res.json({ projectId, members });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Lấy danh sách project của user
export const getUserProjects = async (req, res) => {
  const userId = req.params.userId;
  try {
    // populate đầy đủ projectId, bao gồm status
    const projects = await ProjectMember.find({ userId }).populate("projectId");
    res.json({ projects });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Thay đổi role của thành viên
export const updateRole = async (req, res) => {
  try {
    const { projectId, userId } = req.params;
    const { role } = req.body;

    const updated = await ProjectMember.findOneAndUpdate(
      { projectId, userId },
      { role },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Member not found" });
    res.json({ message: "Role updated", member: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
