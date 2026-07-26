import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import { fetchCommits } from './services/github.js';
import { streamChangelog } from './services/ai.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ ok: true }));

app.post('/api/changelog', async (req, res) => {
  const { owner, repo, base, head } = req.body;

  if (!owner || !repo || !base || !head) {
    return res
      .status(400)
      .json({ error: 'owner, repo, base, and head are all required' });
  }

  let commits;
  try {
    commits = await fetchCommits(owner, repo, base, head);
  } catch (err) {
    const message =
      err.response?.data?.message ||
      'Could not fetch commits. Check the owner/repo/base/head values.';
    return res.status(err.response?.status || 500).json({ error: message });
  }

  if (commits.length === 0) {
    return res.status(404).json({ error: 'No commits found between the given refs' });
  }

  // Server-Sent Events: keep the connection open and push text chunks
  // as Claude generates them, instead of waiting for the full response.
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  streamChangelog(commits, {
    onText: (text) => {
      res.write(`data: ${JSON.stringify({ text })}\n\n`);
    },
    onEnd: () => {
      res.write('data: [DONE]\n\n');
      res.end();
    },
    onError: (err) => {
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    },
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
