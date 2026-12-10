const Book = require('../models/bookModel');
const { HttpError } = require('../middleware/errorHandler');

const STATUSES = ['want_to_read', 'reading', 'finished'];

function parseId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'Invalid book id');
  return id;
}

async function getBooks(req, res, next) {
  try {
    res.json(await Book.listByUser(req.user.id));
  } catch (err) {
    next(err);
  }
}

async function createBook(req, res, next) {
  try {
    const { title, status } = req.body;
    if (!title || !String(title).trim()) throw new HttpError(400, 'Title is required');
    if (status && !STATUSES.includes(status)) throw new HttpError(400, 'Invalid status');
    const book = await Book.create(req.user.id, { ...req.body, title: String(title).trim() });
    res.status(201).json(book);
  } catch (err) {
    next(err);
  }
}

async function updateBook(req, res, next) {
  try {
    const id = parseId(req);
    const { status, notes } = req.body;
    if (status === undefined && notes === undefined) {
      throw new HttpError(400, 'Provide a status or notes to update');
    }
    if (status !== undefined && !STATUSES.includes(status)) {
      throw new HttpError(400, 'Invalid status');
    }
    const book = await Book.update(id, req.user.id, { status, notes });
    if (!book) throw new HttpError(404, 'Book not found');
    res.json(book);
  } catch (err) {
    next(err);
  }
}

async function deleteBook(req, res, next) {
  try {
    const id = parseId(req);
    const deleted = await Book.remove(id, req.user.id);
    if (!deleted) throw new HttpError(404, 'Book not found');
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { getBooks, createBook, updateBook, deleteBook };
