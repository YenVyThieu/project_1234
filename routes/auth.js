const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const passport = require('passport');

const User = require('../models/User');

router.get('/register', (req, res) => {
  res.render('register');
});

router.post('/register', async (req, res) => {
  const { name, email, password, password2 } = req.body;

  let errors = [];

  if (!name || !email || !password || !password2) {
    errors.push("Please fill all information.");
  }
  if (password !== password2) {
    errors.push("Rewrite password does not match.");
  }
  if (password.length < 6) {
    errors.push("Password at least 6 digits.");
  }

  if (errors.length > 0) {
    return res.render('register', { errors, name, email, password, password2 });
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    req.flash('error_msg', 'This email has been registered.');
    return res.redirect('/auth/register');
  }

  const newUser = new User({ name, email, password });

  const salt = await bcrypt.genSalt(10);
  newUser.password = await bcrypt.hash(password, salt);

  await newUser.save();
  req.flash('success_msg', 'Sign up suceeded, please sign in!');
  res.redirect('/auth/login');
});

router.get('/login', (req, res) => {
  res.render('login');
});

router.post('/login', (req, res, next) => {
  passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/auth/login',
    failureFlash: true
  })(req, res, next);
});

router.get('/logout', (req, res) => {
  req.logout(() => {
    req.flash('success_msg', 'Log out suceeded');
    res.redirect('/auth/login');
  });
});

module.exports = router;
