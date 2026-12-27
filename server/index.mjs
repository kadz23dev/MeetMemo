import http from 'node:http';
import { openMeetMemoDb, seedDatabase } from './db.mjs';
import { createApiHandler } from './app.mjs';

const PORT = Number(process.env.PORT || 3001);
const db = openMeetMemoDb();
seedDatabase(db, false);

const server = http.createServer(createApiHandler(db));
server.listen(PORT, '127.0.0.1', () => {
  console.log(`MeetMemo SQLite API listening at http://127.0.0.1:${PORT}`);
});
