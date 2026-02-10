function extractSingleWord(text) {
  if (typeof text !== 'string') {
    return null;
  }

  const normalized = text
    .trim()
    .replace(/[*`"'\n\r\t]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) {
    return null;
  }

  const firstToken = normalized.split(' ')[0].replace(/[^a-zA-Z0-9-]/g, '');
  return firstToken || null;
}

async function askGemini({ prompt, apiKey, model }) {
  if (!apiKey) {
    throw new Error('AI service is not configured. Set GEMINI_API_KEY.');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Answer in exactly one word only. No punctuation. Question: ${prompt}`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0,
      maxOutputTokens: 8,
    },
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    let providerMessage = '';
    try {
      const errorPayload = await response.json();
      providerMessage =
        errorPayload?.error?.message ||
        errorPayload?.message ||
        '';
    } catch (_e) {
      providerMessage = '';
    }
    if (providerMessage) {
      throw new Error(
        `AI provider request failed with status ${response.status}: ${providerMessage}`
      );
    }
    throw new Error(`AI provider request failed with status ${response.status}.`);
  }

  const payload = await response.json();
  const modelText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  const oneWord = extractSingleWord(modelText);

  if (!oneWord) {
    throw new Error('AI provider returned an invalid response.');
  }

  return oneWord;
}

module.exports = {
  askGemini,
};
