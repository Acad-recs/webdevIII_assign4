const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { createNote, getNotes, getNoteById } = require('../controllers/noteController');

// All note routes require JWT authentication
router.use(authMiddleware);

router.post('/', createNote);
router.get('/', getNotes);
router.get('/:id', getNoteById);

module.exports = router;
