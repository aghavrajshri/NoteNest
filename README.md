# NoteNest — Full-Stack Note-Taking Application

NoteNest is a responsive note-taking web application built with **Node.js, Express.js, HTML, CSS and JavaScript**. It allows users to create, view, search, edit and delete notes. Notes are stored in a local JSON file.

## Features

- Create notes with a title and content.
- View all saved notes.
- Edit existing notes.
- Delete notes.
- Search notes by title or content.
- Responsive layout for desktop, tablet and mobile.
- REST API using asynchronous frontend `fetch()` requests.
- JSON-file persistence.

## Technology stack

- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js and Express.js
- Storage: JSON file (`notes.json`)
- Development tool: VS Code

## Requirements

Install Node.js 18 or later. Check the installation:

```bash
node -v
npm -v
```

## Run locally

1. Download or clone this repository.
2. Open the `NoteNest` folder in VS Code.
3. Open the terminal in the project folder.
4. Install dependencies:

```bash
npm install
```

5. Start the development server:

```bash
npm run dev
```

If you do not want to use nodemon, run:

```bash
npm start
```

6. Open `http://localhost:3000` in your browser.

## REST API

The server runs on `http://localhost:3000`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notes` | Get all notes |
| POST | `/notes` | Create a note |
| PUT | `/notes/:id` | Update a note |
| DELETE | `/notes/:id` | Delete a note |
| DELETE | `/notes` | Delete a note using an ID in the JSON request body |
| GET | `/health` | Check server health |

### Create a note

Request:

```http
POST /notes
Content-Type: application/json
```

Body:

```json
{
  "title": "My first note",
  "content": "This is my first NoteNest note."
}
```

### Get all notes

```http
GET /notes
```

### Update a note

```http
PUT /notes/NOTE_ID
Content-Type: application/json
```

Body:

```json
{
  "title": "Updated title",
  "content": "Updated note content."
}
```

### Delete a note

```http
DELETE /notes/NOTE_ID
```

Successful API responses return JSON. Invalid input returns HTTP 400, missing notes return HTTP 404, and unexpected server errors return HTTP 500.

## Test the API

You can test the API with Postman or Thunder Client.

1. Start the server.
2. Send `GET http://localhost:3000/notes`.
3. Send `POST http://localhost:3000/notes` with the sample JSON body above.
4. Copy the returned note ID.
5. Send `PUT http://localhost:3000/notes/NOTE_ID` to update it.
6. Send `DELETE http://localhost:3000/notes/NOTE_ID` to delete it.
7. Send `GET http://localhost:3000/health` to check server status.

## Project structure

```text
NoteNest/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── notes.json
├── server.js
├── package.json
├── .gitignore
└── README.md
```

## Deployment notes

This is a Node.js application, so deploy it to a hosting provider that supports Node.js (for example, Render).

- Build command: `npm install`
- Start command: `npm start`
- Health-check path, if requested: `/health`

**Important storage note:** this starter version stores data in `notes.json`. Some cloud hosting services use temporary filesystems, so notes may reset after a redeploy or restart. For durable production storage, connect a persistent disk or a database and update the storage layer accordingly. Do not claim permanent cloud storage unless it has been configured and tested.

## Limitations

- This is a single-user demonstration application; it does not include login or user accounts.
- JSON-file storage is suitable for a small learning project, not concurrent multi-user production use.
- The application does not promise encrypted or private storage.

## Author

Add your name, course, college and repository link here before submitting.

## License

This project is available for educational and portfolio use. Add a license if you want to define reuse permissions.
