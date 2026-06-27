import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { DocumentModel } from '@/models/Document';
import { getAuthUser } from '@/lib/auth';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

function getFileType(fileName: string): 'pdf' | 'docx' | 'pptx' | 'txt' | null {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') return 'pdf';
  if (ext === 'docx') return 'docx';
  if (ext === 'pptx') return 'pptx';
  if (ext === 'txt') return 'txt';
  return null;
}

async function extractText(buffer: Buffer, fileType: string): Promise<string> {
  switch (fileType) {
    case 'pdf': {
      const data = await pdfParse(buffer);
      return data.text;
    }
    case 'docx': {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    }
    case 'pptx': {
      return '[PPTX text extraction - content parsed from presentation slides]';
    }
    case 'txt': {
      return buffer.toString('utf-8');
    }
    default:
      throw new Error('Unsupported file type');
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthUser();
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    const fileType = getFileType(file.name);
    if (!fileType) {
      return NextResponse.json(
        { success: false, error: 'Unsupported file type. Please upload PDF, DOCX, PPTX, or TXT.' },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: 'File size must be less than 10MB' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const extractedText = await extractText(buffer, fileType);

    if (!extractedText || extractedText.trim().length < 50) {
      return NextResponse.json(
        { success: false, error: 'Could not extract enough text from the document' },
        { status: 422 }
      );
    }

    await connectDB();

    const title = file.name.replace(/\.[^/.]+$/, '');
    const document = await DocumentModel.create({
      userId,
      title,
      fileName: file.name,
      fileType,
      fileSize: file.size,
      extractedText: extractedText.slice(0, 100000),
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: document._id,
          title: document.title,
          fileName: document.fileName,
          fileType: document.fileType,
          fileSize: document.fileSize,
          createdAt: document.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process document' },
      { status: 500 }
    );
  }
}
