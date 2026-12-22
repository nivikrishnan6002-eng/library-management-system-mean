const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  borrowerName: { type: String, required: true, trim: true, maxlength: 100 },
  borrowerId: { type: String, required: true, trim: true, maxlength: 40 },
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  returnDate: { type: Date, default: null },
  status: { type: String, enum: ['issued', 'returned'], default: 'issued' }
}, { timestamps: true });

module.exports = mongoose.model('Loan', loanSchema);
