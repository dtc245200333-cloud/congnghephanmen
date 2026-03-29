const express = require("express");
const path = require("path");
const methodOverride = require("method-override");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

const routes = require("./routes");
const { attachCurrentUser } = require("./middleware/auth");
const { hasPermission } = require("./utils/permissions");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "..", "public")));
app.use(attachCurrentUser);
app.use((req, res, next) => {
  res.locals.can = (permission) => hasPermission(req.user, permission);
  next();
});

app.use(routes);

app.use((req, res) => {
  res.status(404).render("errors/404", {
    pageTitle: "404 - Khong tim thay trang",
    currentPath: req.originalUrl
  });
});

module.exports = app;
