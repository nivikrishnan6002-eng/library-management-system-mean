const express = require('express');
const { body, validationResult } = require('express-validator');
const Book = require('../models/Book');
const Loan = require('../models/Loan');
const router = express.Router();
const validate = (req, res, next) => { const e = validationResult(req); if (!e.isEmpty()) return res.status(400).json({ message: e.array().map(x => x.msg).join(', ') }); next(); };

router.get('/', async (req, res, next) => {
  try { res.json(await Loan.find().populate('book', 'title author isbn').sort({ createdAt: -1 })); }
  catch (e) { next(e); }
});
router.post('/', [body('bookId').isMongoId().withMessage('Select a valid book'), body('borrowerName').trim().notEmpty().withMessage('Borrower name is required'), body('borrowerId').trim().notEmpty().withMessage('Borrower ID is required'), body('dueDate').isISO8601().withMessage('Enter a valid due date')], validate, async (req, res, next) => {
  try {
    const book = await Book.findById(req.body.bookId);
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    if (book.availableCopies < 1) return res.status(409).json({ message: 'No copies are currently available.' });
    const dueDate = new Date(req.body.dueDate);
    if (dueDate <= new Date()) return res.status(400).json({ message: 'Due date must be in the future.' });
    book.availableCopies -= 1; await book.save();
    const loan = await Loan.create({ book: book._id, borrowerName: req.body.borrowerName, borrowerId: req.body.borrowerId, dueDate });
    res.status(201).json(await loan.populate('book', 'title author isbn'));
  } catch (e) { next(e); }
});
router.patch('/:id/return', async (req, res, next) => {
  try {
    const loan = await Loan.findById(req.params.id);
    if (!loan) return res.status(404).json({ message: 'Issue record not found.' });
    if (loan.status === 'returned') return res.status(409).json({ message: 'This book has already been returned.' });
    const book = await Book.findById(loan.book);
    if (book) { book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1); await book.save(); }
    loan.status = 'returned'; loan.returnDate = new Date(); await loan.save();
    res.json(await loan.populate('book', 'title author isbn'));
  } catch (e) { next(e); }
});
module.exports = router;
