const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');
const { ensureAuthenticated } = require('../middleware/auth');

router.get('/', async(req,res)=>{
  let movies = await Movie.find().populate('author');

  movies = movies.map(m => ({
    ...m.toObject(),
    author: m.author || { name: 'Unknown' }
  }));

  res.render('movies/list',{ movies });
});

router.get('/add',ensureAuthenticated,(req,res)=> res.render('movies/form'));
router.post('/add',ensureAuthenticated,async(req,res)=>{
  const {name,description,year,genres,rating} = req.body;
  let errors = [];
  if(!name) errors.push({ msg: 'Name required' });
  if(rating && (rating<0||rating>10)) errors.push({ msg: 'Rating 0-10' });
  if(errors.length>0) return res.render('movies/form',{errors,name,description,year,genres,rating});
  const movie = new Movie({ name, description, year, genres: genres.split(','), rating, author: req.user.id });
  await movie.save();
  req.flash('success_msg','Movie added');
  res.redirect('/movies');
});

router.get('/edit/:id',ensureAuthenticated,async(req,res)=>{
  const movie = await Movie.findById(req.params.id);
  if(!movie || movie.author.toString()!==req.user.id) return res.redirect('/movies');
  res.render('movies/edit',{ movie });
});
router.post('/edit/:id',ensureAuthenticated,async(req,res)=>{
  const movie = await Movie.findById(req.params.id);
  if(!movie || movie.author.toString()!==req.user.id) return res.redirect('/movies');
  const { name,description,year,genres,rating } = req.body;
  movie.name=name; movie.description=description; movie.year=year; movie.genres=genres.split(','); movie.rating=rating;
  await movie.save();
  req.flash('success_msg','Movie updated');
  res.redirect('/movies');
});

router.post('/delete/:id', ensureAuthenticated, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      req.flash('error_msg', 'Movie not found');
      return res.redirect('/movies');
    }

    if (movie.author.toString() !== req.user.id) {
      req.flash('error_msg', 'Unauthorized');
      return res.redirect('/movies');
    }

    await Movie.findByIdAndDelete(req.params.id);

    req.flash('success_msg', 'Movie deleted');
    res.redirect('/movies');
  } catch (err) {
    console.log(err);
    req.flash('error_msg', 'Something went wrong');
    res.redirect('/movies');
  }
});


router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id).populate('author');
    if (!movie) return res.redirect('/movies');

    res.render('movies/detail', { movie });
  } catch (err) {
    console.log(err);
    res.redirect('/movies');
  }
});

module.exports = router;
