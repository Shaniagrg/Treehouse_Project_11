const express = require("express");

const { Op } = require("sequelize");
const { Book, sequelize } = require("../models");

const router = express.Router();

// GET /books - Search for books with pagination
router.get("/", async (req, res, next) => {
  try {
    const searchTerm = (req.query.search || "").trim();
    const currentPage = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = 10;
    const offset = (currentPage - 1) * limit; // Calculate offset for pagination

    const { count, rows } = await Book.findAndCountAll({
      where: searchTerm
        ? {
            [Op.or]: [
              { title: { [Op.like]: `%${searchTerm}%` } },
              { author: { [Op.like]: `%${searchTerm}%` } },
              { genre: { [Op.like]: `%${searchTerm}%` } },
              { first_published: { [Op.like]: `%${searchTerm}%` } },
            ],
          }
        : {}, //empty search shows all books
      limit,
      offset,
    });

    const totalPages = Math.ceil(count / limit);
    //Create an array of page numbers for Pug
    const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
    res.render("books/all_books", {
      books: rows,
      title: "Books",
      searchTerm,
      currentPage,
      totalPages,
      pages,
    });
  } catch (error) {
    next(error);
  }
});

// GET /books/new - Show the empty new book form
router.get("/new", (req, res) => {
  res.render("books/new_book", { book: {}, title: "New Book" }); // Render the 'new_book' Pug template
});

// POST /books/new - Create a new book
router.post("/new", async (req, res, next) => {
  try {
    await Book.create({
      title: req.body.title,
      author: req.body.author,
      genre: req.body.genre,
      first_published: req.body.first_published || null, // empty box becomes "nothing"
    }); // Create a new book record in the database

    res.redirect("/books"); // Redirect to the list of books
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      // If validation error, re-render the form with error messages and typed values
      res.render("books/new_book", {
        book: req.body,
        title: "New Book",
        errors: error.errors, // Pass validation errors to the template
      });
    } else {
      next(error);
    }
  }
});

// GET /books/:id - Show the one book detail
router.get("/:id", async (req, res, next) => {
  try {
    const book = await Book.findByPk(req.params.id); // Fetch the book by ID
    if (!book) {
      const err = new Error("Book not found");
      err.status = 404;
      return next(err);
    }

    res.render("books/update_book", { book, title: book.title });
  } catch (error) {
    next(error);
  }
});

// PUT /books/:id - Update book info in the database
router.put("/:id", async (req, res, next) => {
  let oldTitle = "Update Book"; // remembers the saved title

  try {
    const book = await Book.findByPk(req.params.id); // Fetch the book by ID
    if (!book) {
      const err = new Error("Book not found");
      err.status = 404;
      return next(err);
    }

    oldTitle = book.title; //copy it before updating
    await book.update({
      title: req.body.title,
      author: req.body.author,
      genre: req.body.genre,
      first_published: req.body.first_published || null,
    });

    res.redirect("/books"); // Redirect to the list of books
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      const book = { ...req.body, id: req.params.id };
      res.render("books/update_book", {
        book,
        errors: error.errors,
        title: oldTitle,
      });
    } else {
      next(error);
    }
  }
});

module.exports = router;
