const express = require("express");
const path = require("path");
const app = express();
const dir = path.join(__dirname, "public");
app.use(express.static(dir));
app.get("*", (req, res) => res.sendFile(path.join(dir, "index.html")));
app.listen(process.env.PORT || 3000, () => console.log("Kachin Link running"));
