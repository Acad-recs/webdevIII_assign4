const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const checkNoteOwnership = require('../middleware/checkNoteOwnership');
const {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote
} = require('../controllers/noteController');

// All note routes require JWT authentication
router.use(authMiddleware);

router.post('/', createNote);
router.get('/', getNotes);
router.get('/:id', checkNoteOwnership, getNoteById);
router.put('/:id', checkNoteOwnership, updateNote);
router.delete('/:id', checkNoteOwnership, deleteNote);

module.exports = router;
