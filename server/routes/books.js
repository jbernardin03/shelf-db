const router = require('express').Router();
const c = require('../controllers/booksController');
const requireAuth = require('../middleware/requireAuth');

router.use(requireAuth);
router.get('/', c.getBooks);
router.post('/', c.createBook);
router.put('/:id', c.updateBook);
router.delete('/:id', c.deleteBook);

module.exports = router;
