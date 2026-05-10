# CodeAlpha_URL_Shortener

**CodeAlpha Backend Development Internship — Task 1**

A full-stack URL shortener built with **Express.js** (Node.js). Paste any long URL and get a short, shareable link instantly.

## Features

- Shorten any valid URL to a 6-character code
- Redirect short URLs to the original destination
- Click tracking per link
- Duplicate detection (same URL reuses the same code)
- Built-in frontend (no separate setup needed)
- JSON file-based persistence (no external database required)

## Tech Stack

| Layer    | Technology               |
|----------|--------------------------|
| Runtime  | Node.js                  |
| Framework| Express.js               |
| Database | JSON file (db.json)      |
| Frontend | Vanilla HTML/CSS/JS      |
| ID gen   | nanoid                   |

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start
# Server runs on http://localhost:3000
```

## API Endpoints

### POST `/api/shorten`
Shorten a URL.

**Request body:**
```json
{ "url": "https://www.example.com/some/very/long/path" }
```

**Response:**
```json
{
  "shortCode": "aB3xYz",
  "shortUrl": "http://localhost:3000/aB3xYz",
  "originalUrl": "https://www.example.com/some/very/long/path",
  "createdAt": "2025-01-15T10:30:00.000Z"
}
```

### GET `/:shortCode`
Redirect to the original URL (302 redirect).

### GET `/api/stats`
List all shortened URLs with click counts.

**Response:**
```json
[
  {
    "originalUrl": "https://www.example.com/...",
    "shortCode": "aB3xYz",
    "createdAt": "2025-01-15T10:30:00.000Z",
    "clicks": 14
  }
]
```

## Project Structure

```
CodeAlpha_URL_Shortener/
├── server.js        # Express server + all API routes
├── public/
│   └── index.html   # Frontend UI
├── db.json          # Auto-created on first run
├── package.json
└── README.md
```

## Author

**Sizwe Sigubudu** — CodeAlpha Backend Development Intern
