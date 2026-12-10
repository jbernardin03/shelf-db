const router = require('express').Router();
const { searchBooks } = require('../controllers/searchController');
const requireAuth = require('../middleware/requireAuth');

router.get('/', requireAuth, searchBooks);

module.exports = router;
