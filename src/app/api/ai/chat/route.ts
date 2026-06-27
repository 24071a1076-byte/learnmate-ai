import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { DocumentModel } from '@/models/Document';
import { ChatSession } from '@/models/ChatSession';
import { getAuthUser } from '@/lib/auth';
import { chatWithDocument } from '@/lib/gemini';
import { randomUUID } from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthUser();
    if (!userId) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { documentId, chatId, message } = await req.json();
    if (!documentId || !message) {
      return NextResponse.json(
        { success: false, error: 'Document ID and message are required' },
        { status: 400 }
      );
    }

    await connectDB();

    const document = await DocumentModel.findOne({ _id: documentId, userId });
    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    let chatSession;
    if (chatId) {
      chatSession = await ChatSession.findOne({ _id: chatId, userId });
    }

    if (!chatSession) {
      chatSession = await ChatSession.create({
        userId,
        documentId,
        documentTitle: document.title,
        title: message.slice(0, 50),
        messages: [],
      });
    }

    const userMessage = {
      id: randomUUID(),
      role: 'user' as const,
      content: message,
      timestamp: new Date(),
    };
    chatSession.messages.push(userMessage);

    const previousMessages = chatSession.messages.map((m: { role: string; content: string }) => ({
      role: m.role,
      content: m.content,
    }));

    const aiResponse = await chatWithDocument(
      document.extractedText,
      previousMessages,
      message
    );

    const assistantMessage = {
      id: randomUUID(),
      role: 'assistant' as const,
      content: aiResponse,
      timestamp: new Date(),
    };
    chatSession.messages.push(assistantMessage);
    await chatSession.save();

    return NextResponse.json(
      {
        success: true,
        data: {
          chatId: chatSession._id,
          message: assistantMessage,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json({ success: false, error: 'Failed to process message' }, { status: 500 });
  }
}
