const mongoose = require('mongoose');

const MovieSchema = new mongoose.Schema({
  title: String,
  name: String,
  description: String,
  year: Number,
  genres: [String],
  rating: Number,
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});


module.exports = mongoose.model('Movie', MovieSchema);
