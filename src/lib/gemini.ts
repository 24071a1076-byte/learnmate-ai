import Groq from 'groq-sdk';

let groq: Groq | null = null;

function getGroq() {
  if (!groq) {
    const key = process.env.GROQ_API_KEY;
    if (!key) {
      throw new Error('Please define the GROQ_API_KEY environment variable in .env.local');
    }
    groq = new Groq({ apiKey: key });
  }
  return groq;
}

// Lowered default max_tokens to 2048 to prevent context overflow errors on Groq endpoints
async function chat(prompt: string, jsonMode = false): Promise<string> {
  const completion = await getGroq().chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.6,
    max_tokens: 2048,
    ...(jsonMode && { response_format: { type: 'json_object' } }),
  });
  return completion.choices[0]?.message?.content || '';
}

export async function generateSummary(text: string): Promise<string> {
  const prompt = `You are an expert academic tutor. Generate a comprehensive, student-friendly summary of the following text.

Requirements:
- Use clear headings and subheadings (use markdown ##, ###)
- Use bullet points for key concepts
- Highlight important terms in **bold**
- Include a "Key Takeaways" section at the end
- Keep language simple and easy to revise
- Structure it for quick review before exams

Text to summarize:
${text.slice(0, 10000)}`;

  return chat(prompt);
}

export async function generateFlashcards(text: string): Promise<{ question: string; answer: string }[]> {
  const prompt = `You are an expert academic tutor. Generate 10-15 flashcards from the following text for effective studying.

Focus on key concepts, definitions, and important facts.

Return a JSON object containing a "flashcards" array:
{
  "flashcards": [
    {"question": "...", "answer": "..."}
  ]
}

Text:
${text.slice(0, 10000)}`;

  const responseText = await chat(prompt, true);
  try {
    const data = JSON.parse(responseText);
    return data.flashcards || data;
  } catch (err) {
    throw new Error('Failed to parse flashcards JSON from AI response');
  }
}

export async function generateQuiz(text: string): Promise<{ question: string; options: string[]; correctAnswer: number; explanation: string }[]> {
  const prompt = `You are an expert academic tutor. Generate 10 multiple-choice quiz questions from the following text.

Provide 4 options for each question.
Include a brief explanation for the correct answer.

Return a JSON object containing a "quiz" array:
{
  "quiz": [
    {
      "question": "...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "..."
    }
  ]
}

correctAnswer must be the index integer (0-3).

Text:
${text.slice(0, 10000)}`;

  const responseText = await chat(prompt, true);
  try {
    const data = JSON.parse(responseText);
    return data.quiz || data;
  } catch (err) {
    throw new Error('Failed to parse quiz JSON from AI response');
  }
}

export async function chatWithDocument(text: string, messages: { role: string; content: string }[], question: string): Promise<string> {
  const chatHistory = messages.slice(-8).map(m => `${m.role}: ${m.content}`).join('\n');

  const prompt = `You are a helpful AI study assistant. Answer the student's question based ONLY on the provided document content. Be concise, educational, and helpful.

If the question cannot be answered from the document, say so politely and suggest what topics are covered.

Document Content:
${text.slice(0, 8000)}

Previous Conversation:
${chatHistory}

Student's Question: ${question}

Provide a clear, helpful answer:`;

  return chat(prompt);
}