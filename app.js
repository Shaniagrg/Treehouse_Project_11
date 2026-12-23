const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const methodOverride = require("method-override");
const db = require("./models/index").sequelize;

const indexRouter = require("./routes/index");
const usersRouter = require("./routes/users");
const booksRouter = require("./routes/books");
const patronsRouter = require("./routes/patrons");

const app = express();

(async () => {
  try {
    await db.authenticate();
    console.log("Connection has been established successfully.");
    await db.sync();
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
})();


// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "pug");

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
// Support PUT/DELETE overrides via query string (e.g. ?_method=PUT)
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

//routes
app.use("/", indexRouter);
app.use("/users", usersRouter);
app.use("/books", booksRouter);
app.use("/patrons", patronsRouter);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  const err = new Error("Sorry! We couldn't find the page you were looking for.");
  err.status = 404;
  next(err);
});

// global error handler
app.use(function (err, req, res, next) {
  if (!err.status) {
    err.status = 500;
  }
  if (!err.message) {
    err.message = "An unexpected error occurred. Please try again later.";
  }

  console.error(`Error Status: ${err.status}, Message: ${err.message}`);

  res.status(err.status);
  res.render("error", { err });
});

module.exports = app;
