const express = require("express");
const { Book } = require("../models");
const router = express.Router();

// GET /books - Render list of books
router.get("/", async (req, res, next) => {
  try {
    const books = await Book.findAll(); // Fetch all books from the database
    res.render("books/all_books", { books, title: "Books" }); // Render the 'books' Pug template with the list of books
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
        title: oldTitle 
      });
    } else {
      next(error);
    }
  }
});

module.exports = router;
