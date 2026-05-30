# Chromatic

Describe anything — a mood, a memory, a scene — and get back a 5-color palette that captures it.

## Stack

- **Frontend:** React + Vite
- **Backend:** Express (serves the React build + proxies OpenAI)
- **AI:** OpenAI `gpt-4o-mini` with structured JSON output
- **Hosting:** Railway (single service)

## Local Development

1. Copy `.env.example` to `.env` and add your OpenAI key:
   ```
   OPENAI_API_KEY=your_key_here
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the Express server (terminal 1):
   ```bash
   node server/index.js
   ```

4. Run the Vite dev server (terminal 2):
   ```bash
   npm run dev
   ```

The Vite dev server proxies `/api` requests to Express on port 3000.

## Deploying to Railway

1. Push the repo to GitHub
2. Create a new Railway project from the repo
3. Set the `OPENAI_API_KEY` environment variable in Railway's dashboard
4. Set the build command to `npm run build`
5. Set the start command to `npm start`

Railway will build the React app into `dist/` and then serve it via Express.

## Project Structure

```
server/index.js   Express server — OpenAI proxy + serves React build
src/App.jsx       React frontend
src/App.css       Styles
.env.example      Environment variable template
```
