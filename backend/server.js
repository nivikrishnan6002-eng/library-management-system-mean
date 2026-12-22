require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const booksRouter = require('./routes/books');
const loansRouter = require('./routes/loans');
const errorHandler = require('./middleware/errorHandler');
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:4200' }));
app.use(express.json());
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'Library API is running' }));
app.use('/api/books', booksRouter);
app.use('/api/loans', loansRouter);
app.use((req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use(errorHandler);
const PORT = process.env.PORT || 5000;
async function start() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing. Copy .env.example to .env and configure it.');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');
  app.listen(PORT, () => console.log(`Library API listening on http://localhost:${PORT}`));
}
if (require.main === module) start().catch(err => { console.error(err.message); process.exit(1); });
module.exports = app;
