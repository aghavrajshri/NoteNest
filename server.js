const express = require("express");
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "notes.json");

app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));

async function readNotes() {
  try {
    const content = await fs.readFile(DATA_FILE, "utf8");
    const notes = JSON.parse(content);
    return Array.isArray(notes) ? notes : [];
  } catch (error) {
    if (error.code === "ENOENT") {
      await fs.writeFile(DATA_FILE, "[]\n", "utf8");
      return [];
    }
    throw error;
  }
}

async function writeNotes(notes) {
  const temporaryFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(temporaryFile, `${JSON.stringify(notes, null, 2)}\n`, "utf8");
  await fs.rename(temporaryFile, DATA_FILE);
}

function validateNote(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";

  if (!title || !content) {
    return { error: "Both title and content are required." };
  }
  if (title.length > 100) {
    return { error: "Title must be 100 characters or fewer." };
  }
  if (content.length > 5000) {
    return { error: "Note content must be 5,000 characters or fewer." };
  }
  return { title, content };
}

// GET /notes - return all saved notes
app.get("/notes", async (req, res, next) => {
  try {
    const notes = await readNotes();
    res.json({ success: true, count: notes.length, notes });
  } catch (error) {
    next(error);
  }
});

// POST /notes - create a note
app.post("/notes", async (req, res, next) => {
  try {
    const validated = validateNote(req.body);
    if (validated.error) {
      return res.status(400).json({ success: false, message: validated.error });
    }

    const notes = await readNotes();
    const note = {
      id: crypto.randomUUID(),
      title: validated.title,
      content: validated.content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    notes.unshift(note);
    await writeNotes(notes);
    res.status(201).json({ success: true, message: "Note created successfully.", note });
  } catch (error) {
    next(error);
  }
});

// PUT /notes/:id - update a note (additional CRUD functionality)
app.put("/notes/:id", async (req, res, next) => {
  try {
    const validated = validateNote(req.body);
    if (validated.error) {
      return res.status(400).json({ success: false, message: validated.error });
    }

    const notes = await readNotes();
    const index = notes.findIndex((note) => note.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: "Note not found." });
    }

    notes[index] = {
      ...notes[index],
      title: validated.title,
      content: validated.content,
      updatedAt: new Date().toISOString()
    };
    await writeNotes(notes);
    res.json({ success: true, message: "Note updated successfully.", note: notes[index] });
  } catch (error) {
    next(error);
  }
});

// DELETE /notes/:id - delete one note
app.delete("/notes/:id", async (req, res, next) => {
  try {
    const notes = await readNotes();
    const remainingNotes = notes.filter((note) => note.id !== req.params.id);

    if (remainingNotes.length === notes.length) {
      return res.status(404).json({ success: false, message: "Note not found." });
    }

    await writeNotes(remainingNotes);
    res.json({ success: true, message: "Note deleted successfully." });
  } catch (error) {
    next(error);
  }
});

// Also support DELETE /notes with { "id": "..." } for simple API clients.
app.delete("/notes", async (req, res, next) => {
  try {
    const id = typeof req.body.id === "string" ? req.body.id : "";
    if (!id) {
      return res.status(400).json({ success: false, message: "Provide a note id in the request body." });
    }

    const notes = await readNotes();
    const remainingNotes = notes.filter((note) => note.id !== id);
    if (remainingNotes.length === notes.length) {
      return res.status(404).json({ success: false, message: "Note not found." });
    }

    await writeNotes(remainingNotes);
    res.json({ success: true, message: "Note deleted successfully." });
  } catch (error) {
    next(error);
  }
});

// Health check for deployment platforms
app.get("/health", (req, res) => {
  res.json({ success: true, message: "NoteNest server is running." });
});

// Serve the app for the root route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Central error handler
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ success: false, message: "Something went wrong on the server." });
});

app.listen(PORT, () => {
  console.log(`NoteNest is running at http://localhost:${PORT}`);
});