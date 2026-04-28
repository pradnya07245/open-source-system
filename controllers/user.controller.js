const User = require("../models/user.model");
const bcrypt = require("bcrypt");

const sanitizeUser = (user) => {
  const obj = user.toObject ? user.toObject() : user;
  delete obj.password;
  return obj;
};

exports.createUser = async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const user = await User.create({
      ...req.body,
      password: hashedPassword,
    });

    const safeUser = sanitizeUser(user);

    await global.redisClient.set(`user:${user._id}`, JSON.stringify(safeUser));

    res.send(safeUser);
  } catch (err) {
    res.status(500).send(err.message);
  }
};

exports.getUser = async (req, res) => {
  try {
    const key = `user:${req.params.id}`;

    const cached = await global.redisClient.get(key);
    if (cached) {
      return res.send({ source: "cache", data: JSON.parse(cached) });
    }

    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).send("User not found");

    await global.redisClient.set(key, JSON.stringify(user));

    res.send({ source: "db", data: user });
  } catch (err) {
    res.status(500).send(err.message);
  }
};

exports.updateUser = async (req, res) => {
  try {
    if (req.body.password) {
      req.body.password = await bcrypt.hash(req.body.password, 10);
    }

    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    }).select("-password");

    if (!user) return res.status(404).send("User not found");

    await global.redisClient.set(`user:${req.params.id}`, JSON.stringify(user));

    res.send(user);
  } catch (err) {
    res.status(500).send(err.message);
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) return res.status(404).send("User not found");

    await global.redisClient.del(`user:${req.params.id}`);

    res.send({ message: "User deleted" });
  } catch (err) {
    res.status(500).send(err.message);
  }
};
