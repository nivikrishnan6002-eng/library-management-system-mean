const express = require('express');
const { body, validationResult } = require('express-validator');
const Book = require('../models/Book');
const Loan = require('../models/Loan');
const router = express.Router();
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array().map(e => e.msg).join(', ') });
  next();
};
const bookRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 120 }),
  body('author').trim().notEmpty().withMessage('Author is required').isLength({ max: 100 }),
  body('isbn').trim().notEmpty().withMessage('ISBN is required').isLength({ max: 30 }),
  body('category').trim().notEmpty().withMessage('Category is required').isLength({ max: 60 }),
  body('totalCopies').isInt({ min: 1 }).withMessage('Total copies must be a positive whole number'),
  body('availableCopies').optional().isInt({ min: 0 }).withMessage('Available copies cannot be negative')
];

// GET /api/books?search=keyword
router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    const filter = search ? { $or: ['title', 'author', 'isbn', 'category'].map(k => ({ [k]: { $regex: search.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&'), $options: 'i' } })) } : {};
    res.json(await Book.find(filter).sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try { const book = await Book.findById(req.params.id); if (!book) return res.status(404).json({ message: 'Book not found.' }); res.json(book); }
  catch (e) { next(e); }
});
router.post('/', bookRules, validate, async (req, res, next) => {
  try {
    const total = Number(req.body.totalCopies);
    const available = req.body.availableCopies === undefined ? total : Number(req.body.availableCopies);
    if (available > total) return res.status(400).json({ message: 'Available copies cannot exceed total copies.' });
    const book = await Book.create({ ...req.body, totalCopies: total, availableCopies: available });
    res.status(201).json(book);
  } catch (e) { next(e); }
});
router.put('/:id', bookRules, validate, async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    const activeLoans = await Loan.countDocuments({ book: book._id, status: 'issued' });
    const total = Number(req.body.totalCopies);
    if (total < activeLoans) return res.status(400).json({ message: `Cannot set total copies below ${activeLoans} currently issued copies.` });
    const available = req.body.availableCopies === undefined ? total - activeLoans : Number(req.body.availableCopies);
    if (available > total - activeLoans) return res.status(400).json({ message: 'Available copies conflict with currently issued books.' });
    Object.assign(book, req.body, { totalCopies: total, availableCopies: available });
    await book.save(); res.json(book);
  } catch (e) { next(e); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    const active = await Loan.countDocuments({ book: req.params.id, status: 'issued' });
    if (active) return res.status(409).json({ message: 'Return all issued copies before deleting this book.' });
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    res.json({ message: 'Book deleted successfully.' });
  } catch (e) { next(e); }
});
module.exports = router;
