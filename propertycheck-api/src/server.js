"use strict";
const { createServer } = require("./app");
const PORT = process.env.PORT || 3000;
createServer().listen(PORT, () => {
  const { DEV_KEY } = require("./middleware/auth");
  console.log(`PropertyCheck API v1.0.0 listening on port ${PORT}`);
  if (process.env.NODE_ENV !== "production") console.log(`Dev key: ${DEV_KEY}`);
});
