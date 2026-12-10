require('dotenv').config();
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const { initDb } = require('./db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
  console.error('Missing JWT_SECRET or DATABASE_URL. Check your .env file or hosting settings.');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/books', require('./routes/books'));
app.use('/api/search', require('./routes/search'));
app.use('/api', notFound);

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

initDb()
  .then(() => app.listen(PORT, () => console.log(`Shelf running on port ${PORT}`)))
  .catch((err) => {
    console.error('Database setup failed:', err.message);
    process.exit(1);
  });
