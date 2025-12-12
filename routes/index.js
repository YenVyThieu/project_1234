const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');

router.get('/', async (req, res) => {
  const movies = await Movie.find().limit(10);
  res.render('index', { movies });
});

module.exports = router;
