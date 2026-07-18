const express = require("express");
const cors = require("cors");
const path = require("path");
const { PORT } = require("./shared/config");
const { reset } = require("./shared/db");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../client")));
app.use("/api", require("./modules/auth/routes"));
app.use("/api", require("./modules/trust/routes"));
app.use("/api", require("./modules/trust/trust-engine-routes"));

app.post("/api/reset", (req, res) => {
  reset();
  res.json({ reset: true });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`AuthHack server listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
