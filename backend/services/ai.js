import OpenAI from 'openai';

// Groq's API is OpenAI-compatible, so we just point the OpenAI SDK at
// Groq's base URL instead of OpenAI's. Free tier, no credit card needed:
// https://console.groq.com/keys
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

const SYSTEM_PROMPT = `You are a release notes generator. Given raw git commit
messages, produce a clean, categorized changelog in Markdown with sections:
"Features", "Fixes", "Chores/Other", and "Breaking Changes" (omit a section
if it would be empty). Group related commits together, drop noise like
"wip" or "fix typo" commits unless nothing else is available, and write for
end users rather than developers. Do not invent changes that aren't implied
by the commit messages.`;

/**
 * Streams a changelog back via the provided callbacks so the caller
 * (an Express route) can forward chunks to the client as they arrive.
 */
export async function streamChangelog(commits, { onText, onEnd, onError }) {
  const commitList = commits
    .map((c) => `- ${c.message} (${c.sha}, by ${c.author})`)
    .join('\n');

  try {
    const stream = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile', // free-tier Groq model
      stream: true,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Here are the commits:\n\n${commitList}` },
      ],
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content;
      if (text) onText(text);
    }

    onEnd();
  } catch (err) {
    onError(err);
  }
}