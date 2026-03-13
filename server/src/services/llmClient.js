const PROVIDERS = {
  openai: {
    url: 'https://api.openai.com/v1/chat/completions',
    authHeader: (key) => `Bearer ${key}`,
    buildBody: (model, systemPrompt, userPrompt) => ({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.9,
      max_tokens: 2000,
    }),
    extractContent: (data) => data.choices?.[0]?.message?.content,
  },

  anthropic: {
    url: 'https://api.anthropic.com/v1/messages',
    authHeader: (key) => key, // x-api-key header
    buildBody: (model, systemPrompt, userPrompt) => ({
      model,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
      max_tokens: 2000,
      temperature: 0.9,
    }),
    extractContent: (data) => {
      const block = data.content?.find(b => b.type === 'text');
      return block?.text;
    },
    extraHeaders: { 'anthropic-version': '2023-06-01' },
  },
};

class LLMClient {
  constructor() {
    this.enabled = process.env.LLM_ENABLED !== 'false';
    this.provider = process.env.LLM_PROVIDER || 'openai';
    this.apiKey = process.env.LLM_API_KEY;
    this.model = process.env.LLM_MODEL || 'gpt-4o-mini';
    this.timeoutMs = 15000;
    this.maxRetries = 1;
  }

  isAvailable() {
    return this.enabled && this.apiKey && this.apiKey !== 'your-api-key-here';
  }

  async complete(systemPrompt, userPrompt) {
    if (!this.isAvailable()) {
      throw new Error('LLM client is not configured — set LLM_API_KEY in .env');
    }

    const providerConfig = PROVIDERS[this.provider];
    if (!providerConfig) {
      throw new Error(`Unknown LLM provider: ${this.provider}`);
    }

    let lastError;
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const content = await this._call(providerConfig, systemPrompt, userPrompt);
        return this._parseJson(content);
      } catch (err) {
        lastError = err;
        if (attempt < this.maxRetries) {
          console.warn(`LLM attempt ${attempt + 1} failed, retrying:`, err.message);
        }
      }
    }

    throw lastError;
  }

  async _call(config, systemPrompt, userPrompt) {
    const body = config.buildBody(this.model, systemPrompt, userPrompt);
    const headers = {
      'Content-Type': 'application/json',
      ...(config.extraHeaders || {}),
    };

    if (this.provider === 'anthropic') {
      headers['x-api-key'] = config.authHeader(this.apiKey);
    } else {
      headers['Authorization'] = config.authHeader(this.apiKey);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(config.url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`LLM API ${response.status}: ${errBody.slice(0, 200)}`);
      }

      const data = await response.json();
      const content = config.extractContent(data);
      if (!content) {
        throw new Error('LLM returned empty content');
      }

      return content;
    } finally {
      clearTimeout(timeout);
    }
  }

  _parseJson(content) {
    // Strip markdown code fences if present
    let cleaned = content.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '');
    }

    try {
      return JSON.parse(cleaned);
    } catch (err) {
      throw new Error(`Failed to parse LLM JSON response: ${err.message}\nRaw: ${cleaned.slice(0, 300)}`);
    }
  }
}

// Singleton
const llmClient = new LLMClient();

module.exports = { llmClient };
