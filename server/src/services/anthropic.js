const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic.default({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// Send a message to a specific agent
async function sendMessage({ systemPrompt, messages, model = 'claude-sonnet-4-5-20250929', maxTokens = 4096 }) {
  try {
    const response = await client.messages.create({
      model,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content
      }))
    });

    return {
      content: response.content[0].text,
      usage: {
        input_tokens: response.usage.input_tokens,
        output_tokens: response.usage.output_tokens
      },
      stop_reason: response.stop_reason
    };
  } catch (err) {
    console.error('Anthropic API error:', err.message);
    throw new Error(`AI service error: ${err.message}`);
  }
}

// Stream a message (for real-time chat UI)
async function streamMessage({ systemPrompt, messages, model = 'claude-sonnet-4-5-20250929', maxTokens = 4096, onText, onDone }) {
  try {
    const stream = await client.messages.stream({
      model,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content
      }))
    });

    let fullText = '';
    let usage = { input_tokens: 0, output_tokens: 0 };

    stream.on('text', (text) => {
      fullText += text;
      if (onText) onText(text);
    });

    const finalMessage = await stream.finalMessage();
    usage = {
      input_tokens: finalMessage.usage.input_tokens,
      output_tokens: finalMessage.usage.output_tokens
    };

    if (onDone) onDone(fullText, usage);

    return { content: fullText, usage };
  } catch (err) {
    console.error('Anthropic streaming error:', err.message);
    throw new Error(`AI service error: ${err.message}`);
  }
}

module.exports = { sendMessage, streamMessage };
