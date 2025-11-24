import bcrypt from "bcrypt";

const hashPassword = async function () {
  if (!this.isModified("password")) return; // chỉ hash khi password mới hoặc thay đổi
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
};

export default hashPassword;
