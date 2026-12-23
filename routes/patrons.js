const express = require("express");
const router = express.Router();
const { Patron } = require("../models");

// All Patrons Route
router.get("/", async (req, res, next) => {
  try {
    // Fetch all patrons from the database
    const patrons = await Patron.findAll(); 

    res.render("patrons/all_patrons", {
        patrons,
        title: "Patrons",
        searchTerm: "",
        pagination: {
          previousPage: null,
          pages: [],
          nextPage: null,
        },
      });
  } catch (error) {
    next(error);
  }
});

// Get and render the form for creating a new patron form
router.get("/new", (req, res, next) => {
  res.render("patrons/new_patron", { patron: {}, title: "New Patron" }); // Render the 'new_patron' Pug template
});

// Create Patron Route
router.post("/new", async (req, res, next) => {
  try {
    const lastPatron = await Patron.findOne({ order: [["id", "DESC"]] });
    const nextLibraryId =
      lastPatron && lastPatron.library_id != null
        ? Number(lastPatron.library_id) + 1
        : 1;

    await Patron.create({
      first_name: req.body.first_name,
      last_name: req.body.last_name,
      address: req.body.address,
      email: req.body.email,
      library_id: nextLibraryId,
      zip_code: req.body.zip_code || null,
    }); 

    res.redirect("/patrons");
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      res.render("patrons/new_patron", {
        patron: req.body,
        title: "New Patron",
        errors: error.errors, // Pass validation errors to the template
      });
    } else {
      next(error);
    }
  }
});

// GET Patron Detail Route
router.get("/:id", async (req, res, next) => {
  try {
    const patron = await Patron.findByPk(req.params.id); 

    // Trigger 404 if no patron matches the ID
    if (!patron) {
      const err = new Error("Patron not found");
      err.status = 404;
      return next(err);
    }

    res.render("patrons/update_patron", {
      patron,
      title: `${patron.first_name} ${patron.last_name}`,
    });
  } catch (error) {
    next(error);
  }
});

// Update Patron Route
router.put("/:id", async (req, res, next) => {
  try {
    const patron = await Patron.findByPk(req.params.id);

    // Trigger 404 if no patron matches the ID
    if (!patron) {
      const err = new Error("Patron not found");
      err.status = 404;
      return next(err);
    }

    await patron.update({
      first_name: req.body.first_name,
      last_name: req.body.last_name,
      address: req.body.address,
      email: req.body.email,
      zip_code: req.body.zip_code || null,
    });

    res.redirect("/patrons");
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      // Keep the record ID so the form action still points to /patrons/:id
      const patronData = { ...req.body, id: req.params.id };
      res.render("patrons/update_patron", {
        patron: patronData,
        title: "Update Patron",
        errors: error.errors,
      });
    } else {
      next(error);
    }
  }
});

module.exports = router;
