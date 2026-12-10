const noteForm = document.getElementById("note-form");
const titleInput = document.getElementById("note-title");
const contentInput = document.getElementById("note-content");
const notesGrid = document.getElementById("notes-grid");
const emptyState = document.getElementById("empty-state");
const statusMessage = document.getElementById("status-message");
const searchInput = document.getElementById("search-input");
const noteCount = document.getElementById("note-count");
const headingCount = document.getElementById("heading-count");
const saveButton = document.getElementById("save-button");
const cancelEditButton = document.getElementById("cancel-edit");
const formHeading = document.getElementById("form-heading");

let allNotes = [];
let editingId = null;

function showMessage(message = "", isError = true) {
  statusMessage.textContent = message;
  statusMessage.style.color = isError ? "#a34b69" : "#4f8a70";
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "The request could not be completed.");
  }
  return data;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Recently";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function renderNotes(notes) {
  notesGrid.replaceChildren();
  noteCount.textContent = allNotes.length;
  headingCount.textContent = allNotes.length;
  emptyState.classList.toggle("hidden", notes.length > 0);

  notes.forEach((note) => {
    const card = document.createElement("article");
    card.className = "note-card";

    const title = document.createElement("h3");
    title.textContent = note.title;

    const content = document.createElement("p");
    content.textContent = note.content;

    const date = document.createElement("span");
    date.className = "note-date";
    date.textContent = `Updated ${formatDate(note.updatedAt || note.createdAt)}`;

    const actions = document.createElement("div");
    actions.className = "note-actions";

    const editButton = document.createElement("button");
    editButton.className = "icon-button";
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.setAttribute("aria-label", `Edit ${note.title}`);
    editButton.addEventListener("click", () => beginEdit(note));

    const deleteButton = document.createElement("button");
    deleteButton.className = "icon-button delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${note.title}`);
    deleteButton.addEventListener("click", () => deleteNote(note.id));

    actions.append(editButton, deleteButton);
    card.append(title, content, date, actions);
    notesGrid.append(card);
  });
}

function applySearch() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = allNotes.filter((note) =>
    `${note.title} ${note.content}`.toLowerCase().includes(query)
  );
  renderNotes(filtered);
  if (allNotes.length > 0 && filtered.length === 0) {
    emptyState.classList.remove("hidden");
    emptyState.querySelector("h3").textContent = "No matching notes found.";
    emptyState.querySelector("p").textContent = "Try another search word.";
  } else {
    emptyState.querySelector("h3").textContent = "Your page is waiting for an idea.";
    emptyState.querySelector("p").textContent = "Create your first note and it will appear here.";
  }
}

async function loadNotes() {
  try {
    const data = await apiRequest("/notes");
    allNotes = data.notes || [];
    applySearch();
    showMessage("", false);
  } catch (error) {
    showMessage(`Could not load notes: ${error.message}`);
  }
}

function resetForm() {
  editingId = null;
  noteForm.reset();
  formHeading.textContent = "Create a note";
  saveButton.innerHTML = "<span>＋</span> Save note";
  cancelEditButton.classList.add("hidden");
}

function beginEdit(note) {
  editingId = note.id;
  titleInput.value = note.title;
  contentInput.value = note.content;
  formHeading.textContent = "Edit your note";
  saveButton.textContent = "Update note";
  cancelEditButton.classList.remove("hidden");
  document.getElementById("create-note").scrollIntoView({ behavior: "smooth" });
  titleInput.focus();
}

noteForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!title || !content) {
    showMessage("Please enter both a title and note content.");
    return;
  }

  saveButton.disabled = true;
  try {
    const isEditing = Boolean(editingId);
    const url = isEditing ? `/notes/${editingId}` : "/notes";
    const method = isEditing ? "PUT" : "POST";
    await apiRequest(url, {
      method,
      body: JSON.stringify({ title, content })
    });

    resetForm();
    searchInput.value = "";
    await loadNotes();
    showMessage(isEditing ? "Your note was updated." : "Your note was saved.", false);
  } catch (error) {
    showMessage(error.message);
  } finally {
    saveButton.disabled = false;
  }
});

async function deleteNote(id) {
  if (!window.confirm("Are you sure you want to delete this note?")) return;

  try {
    await apiRequest(`/notes/${id}`, { method: "DELETE" });
    if (editingId === id) resetForm();
    await loadNotes();
    showMessage("Note deleted successfully.", false);
  } catch (error) {
    showMessage(error.message);
  }
}

cancelEditButton.addEventListener("click", resetForm);
searchInput.addEventListener("input", applySearch);

loadNotes();
