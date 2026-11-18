const Note = require('../models/Note');

// @desc    Create a new note
// @route   POST /api/notes
// @access  Protected
const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const note = new Note({
      title,
      content,
      owner: req.user.id
    });

    const savedNote = await note.save();

    return res.status(201).json({
      _id: savedNote._id.toString(),
      id: savedNote._id.toString(),
      title: savedNote.title,
      content: savedNote.content,
      owner: savedNote.owner.toString(),
      createdAt: savedNote.createdAt,
      updatedAt: savedNote.updatedAt
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get all notes for current user (or all if admin)
// @route   GET /api/notes
// @access  Protected
const getNotes = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { owner: req.user.id };
    const notes = await Note.find(query).sort({ createdAt: -1 });

    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get single note by ID
// @route   GET /api/notes/:id
// @access  Protected
const getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Check ownership or admin
    if (note.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: You do not own this note' });
    }

    return res.status(200).json(note);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Update a note by ID
// @route   PUT /api/notes/:id
// @access  Protected
const updateNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Check ownership
    if (note.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: You do not own this note' });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;

    const updatedNote = await note.save();

    return res.status(200).json({
      message: 'Note updated successfully',
      note: updatedNote
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a note by ID
// @route   DELETE /api/notes/:id
// @access  Protected
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Check ownership
    if (note.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: You do not own this note' });
    }

    await Note.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      message: 'Note deleted successfully',
      id: req.params.id
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { createNote, getNotes, getNoteById, updateNote, deleteNote };
