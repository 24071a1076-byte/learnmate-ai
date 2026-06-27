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

async function chat(prompt: string): Promise<string> {
  const completion = await getGroq().chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.6,
    max_tokens: 4096,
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
${text.slice(0, 12000)}`;

  return chat(prompt);
}

export async function generateFlashcards(text: string): Promise<{ question: string; answer: string }[]> {
  const prompt = `You are an expert academic tutor. Generate 10-15 flashcards from the following text for effective studying.

Each flashcard should have a clear question and a concise answer.
Focus on key concepts, definitions, and important facts.

Return the response as a JSON array with this exact format:
[{"question": "...", "answer": "..."}]

Only return the JSON array, no other text.

Text:
${text.slice(0, 12000)}`;

  const responseText = await chat(prompt);
  const jsonMatch = responseText.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error('Failed to parse flashcards');
  return JSON.parse(jsonMatch[0]);
}

export async function generateQuiz(text: string): Promise<{ question: string; options: string[]; correctAnswer: number; explanation: string }[]> {
  const prompt = `You are an expert academic tutor. Generate 10 multiple-choice quiz questions from the following text.

Each question should test understanding of key concepts.
Provide 4 options for each question.
Include a brief explanation for the correct answer.

Return the response as a JSON array with this exact format:
[{"question": "...", "options": ["A", "B", "C", "D"], "correctAnswer": 0, "explanation": "..."}]

correctAnswer is the index (0-3) of the correct option.
Only return the JSON array, no other text.

Text:
${text.slice(0, 12000)}`;

  const responseText = await chat(prompt);
  const jsonMatch = responseText.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error('Failed to parse quiz');
  return JSON.parse(jsonMatch[0]);
}

export async function chatWithDocument(text: string, messages: { role: string; content: string }[], question: string): Promise<string> {
  const chatHistory = messages.slice(-10).map(m => `${m.role}: ${m.content}`).join('\n');

  const prompt = `You are a helpful AI study assistant. Answer the student's question based ONLY on the provided document content. Be concise, educational, and helpful.

If the question cannot be answered from the document, say so politely and suggest what topics are covered.

Document Content:
${text.slice(0, 10000)}

Previous Conversation:
${chatHistory}

Student's Question: ${question}

Provide a clear, helpful answer:`;

  return chat(prompt);
}
