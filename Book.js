const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
  author: { type: String, required: [true, 'Author is required'], trim: true, maxlength: 100 },
  isbn: { type: String, required: [true, 'ISBN is required'], trim: true, unique: true, maxlength: 30 },
  category: { type: String, required: [true, 'Category is required'], trim: true, maxlength: 60 },
  totalCopies: { type: Number, required: true, min: 1, validate: Number.isInteger },
  availableCopies: { type: Number, required: true, min: 0, validate: Number.isInteger }
}, { timestamps: true });

bookSchema.pre('validate', function () {
  if (this.availableCopies > this.totalCopies) this.invalidate('availableCopies', 'Available copies cannot exceed total copies');
});

module.exports = mongoose.model('Book', bookSchema);
