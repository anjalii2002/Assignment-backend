const { Op } = require("sequelize");
const User = require("../models/User");

exports.getAllUsers = async (req, res) => {
  try {
    let { page = 1, size = 10, search = "" } = req.query;
    page = parseInt(page);
    size = parseInt(size);

    // sirf role = "user"
    const where = {
      role: "user",
      ...(search && {
        [Op.or]: [
          { name: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } },
        ],
      }),
    };

    const { rows, count } = await User.findAndCountAll({
      where,
      offset: (page - 1) * size,
      limit: size,
      order: [["createdAt", "DESC"]],
    });

    const usersWithImage = rows.map((user) => {
      const u = user.toJSON();
      return {
        ...u,
        profileImage: u.profileImage
          ? `${req.protocol}://${req.get("host")}/uploads/${u.profileImage}`
          : null,
      };
    });

    console.log("Fetched Users:", usersWithImage);

    res.json({
      items: usersWithImage,
      total: count,
      page,
      size,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching users", error: err.message });
  }
};
