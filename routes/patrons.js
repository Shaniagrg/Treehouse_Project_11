const express = require("express");
const router = express.Router();
const { Op } = require("sequelize");
const { Patron } = require("../models");

// All Patrons Route
router.get("/", async (req, res, next) => {
  try {
    const searchTerm = (req.query.search || "").trim();
    const currentPage = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = 10;
    const offset = (currentPage - 1) * limit; // Calculate offset for pagination

    const { count, rows } = await Patron.findAndCountAll({
      where: searchTerm
        ? {
            [Op.or]: [
              { first_name: { [Op.like]: `%${searchTerm}%` } },
              { last_name: { [Op.like]: `%${searchTerm}%` } },
              { email: { [Op.like]: `%${searchTerm}%` } },
              { address: { [Op.like]: `%${searchTerm}%` } },
              { library_id: { [Op.like]: `%${searchTerm}%` } },
              { zip_code: { [Op.like]: `%${searchTerm}%` } },
            ],
          }
        : {}, // empty search shows all patrons
      limit,
      offset,
    });

    const totalPages = Math.ceil(count / limit);
    // Create an array of page numbers for Pug
    const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
    res.render("patrons/all_patrons", {
      patrons: rows,
      title: "Patrons",
      searchTerm,
      currentPage,
      totalPages,
      pages,
    });
  } catch (error) {
    next(error);
  }
});

// GET /patrons/new - show the empty new patron form
router.get("/new", (req, res, next) => {
  res.render("patrons/new_patron", { patron: {}, title: "New Patron" }); // Render the 'new_patron' Pug template
});

// POST /patrons/new - save a new patron
router.post("/new", async (req, res, next) => {
  try {
    // next library ID = last patron's library ID + 1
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
        errors: error.errors,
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

// PUT /patrons/:id - save changes to a patron
router.put("/:id", async (req, res, next) => {
  let oldName = "Update Patron";
  try {
    const patron = await Patron.findByPk(req.params.id);

    // Trigger 404 if no patron matches the ID
    if (!patron) {
      const err = new Error("Patron not found");
      err.status = 404;
      return next(err);
    }
    oldName = `${patron.first_name} ${patron.last_name}`;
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
        title: oldName,
        errors: error.errors,
      });
    } else {
      next(error);
    }
  }
});

module.exports = router;
