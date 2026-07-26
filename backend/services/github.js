import axios from 'axios';

/**
 * Fetches the list of commits between two refs (branches, tags, or SHAs)
 * using GitHub's "compare" API.
 */
export async function fetchCommits(owner, repo, base, head) {
  const url = `https://api.github.com/repos/${owner}/${repo}/compare/${base}...${head}`;

  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const { data } = await axios.get(url, { headers });

  return data.commits.map((c) => ({
    sha: c.sha.slice(0, 7),
    message: c.commit.message.split('\n')[0],
    author: c.commit.author?.name || 'unknown',
  }));
}
