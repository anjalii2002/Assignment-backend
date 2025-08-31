
const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const User = sequelize.define("User", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  profileImage: { type: DataTypes.STRING }, 
  role: { type: DataTypes.ENUM("user", "admin"), defaultValue: "user" },
  isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
});

module.exports = User;
