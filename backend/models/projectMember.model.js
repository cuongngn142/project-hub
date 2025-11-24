import mongoose from "mongoose";

const projectMemberSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: { type: String, enum: ["member", "leader"], default: "member" },
  },
  { timestamps: true, collection: "project-members" }
);

const ProjectMember = mongoose.model("ProjectMember", projectMemberSchema);
export default ProjectMember;
