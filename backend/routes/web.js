const express = require("express");
const Router = express.Router();

Router.get("*", (req, res) => {
  res.sendFile(path.join(APP_PATH, "build/front/index.html"));
});

module.exports = Router;
