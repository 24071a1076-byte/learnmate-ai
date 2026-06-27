'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { QuizViewer } from '@/components/quiz/QuizViewer';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function QuizPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [questions, setQuestions] = useState<{ id: string; question: string; options: string[]; correctAnswer: number; explanation: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [docTitle, setDocTitle] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && id) fetchQuiz();
  }, [user, id]);

  async function fetchQuiz() {
    try {
      const res = await fetch(`/api/documents/${id}`);
      const data = await res.json();
      if (data.success) {
        setDocTitle(data.data.title);
        if (data.data.quiz?.questions?.length > 0) {
          setQuestions(data.data.quiz.questions);
        } else {
          const genRes = await fetch('/api/ai/quiz', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ documentId: id }),
          });
          const genData = await genRes.json();
          if (genData.success) setQuestions(genData.data.quiz.questions);
          else throw new Error(genData.error);
        }
      }
    } catch (err) {
      toast.error('Failed to load quiz');
    } finally {
      setLoading(false);
    }
  }

  if (authLoading || !user || loading) return <PageSkeleton />;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">Quiz</h1>
          <p className="text-sm text-slate-400">{docTitle}</p>
        </div>
      </div>

      <QuizViewer questions={questions} />
    </div>
  );
}
