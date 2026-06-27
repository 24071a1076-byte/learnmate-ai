'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { DocumentUpload } from '@/components/documents/DocumentUpload';
import { FileText, Trash2, Plus, Upload, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface DocumentItem {
  _id: string;
  title: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}

export default function DocumentsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) fetchDocuments();
  }, [user]);

  async function fetchDocuments() {
    try {
      const res = await fetch('/api/documents');
      const data = await res.json();
      if (data.success) setDocuments(data.data);
    } catch {
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  }

  async function deleteDocument(id: string) {
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setDocuments((prev) => prev.filter((d) => d._id !== id));
        toast.success('Document deleted');
      }
    } catch {
      toast.error('Failed to delete document');
    }
  }

  function formatSize(bytes: number) {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  const filtered = documents.filter((doc) =>
    doc.title.toLowerCase().includes(search.toLowerCase()) ||
    doc.fileName.toLowerCase().includes(search.toLowerCase())
  );

  if (authLoading || !user) return <PageSkeleton />;

  return (
    <div className="mx-auto max-w-6xl px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-bold text-white tracking-tight">Documents</h1>
          <p className="mt-1 text-sm text-[#5C5C6F]">
            {documents.length} {documents.length === 1 ? 'document' : 'documents'} in your library
          </p>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowUpload(!showUpload)}
          className="flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-400 transition-colors"
        >
          {showUpload ? <X size={16} /> : <Upload size={16} />}
          {showUpload ? 'Close' : 'Upload'}
        </motion.button>
      </div>

      {/* Upload area */}
      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl bg-[#12121A] border border-white/[0.06] p-6">
              <DocumentUpload
                onUploadComplete={() => {
                  fetchDocuments();
                  setShowUpload(false);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search — only show when documents exist */}
      {documents.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="relative"
        >
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5C5C6F]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documents..."
            className="w-full rounded-xl bg-[#12121A] border border-white/[0.06] pl-10 pr-4 py-3 text-sm text-white placeholder-[#5C5C6F] outline-none focus:border-indigo-500/30 transition-colors"
          />
        </motion.div>
      )}

      {/* Document grid */}
      {loading ? (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="rounded-2xl bg-[#12121A] border border-white/[0.06] p-5 animate-pulse">
              <div className="flex items-start gap-3">
                <div className="h-11 w-11 rounded-xl bg-white/[0.04]" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded-md bg-white/[0.04]" />
                  <div className="h-3 w-1/2 rounded-md bg-white/[0.03]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : documents.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-white/[0.06]">
              <FileText size={32} className="text-[#5C5C6F]" />
            </div>
            <div className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/30">
              <Plus size={12} className="text-indigo-300" />
            </div>
          </div>
          <h3 className="text-lg font-semibold text-white mt-6">Your library is empty</h3>
          <p className="text-sm text-[#8B8B9E] mt-2 max-w-sm">
            Upload PDF, DOCX, or text files. LearnMate will help you study smarter with AI-generated summaries, flashcards, and quizzes.
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowUpload(true)}
            className="mt-6 flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-400 transition-colors"
          >
            <Upload size={16} />
            Upload your first document
          </motion.button>
        </motion.div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Search size={24} className="text-[#5C5C6F] mb-3" />
          <p className="text-sm text-[#8B8B9E]">No documents match "{search}"</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc, i) => (
            <motion.div
              key={doc._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
            >
              <Link href={`/documents/${doc._id}`}>
                <div className="group relative rounded-2xl bg-[#12121A] border border-white/[0.06] p-5 transition-all duration-300 hover:border-white/[0.1] hover:bg-[#14141F]">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/[0.08] border border-indigo-500/[0.12]">
                      <FileText size={18} className="text-indigo-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-white">{doc.title}</p>
                      <p className="text-[11px] text-[#5C5C6F] mt-1 truncate">{doc.fileName}</p>
                      <div className="flex items-center gap-2 mt-2.5">
                        <span className="inline-flex items-center rounded-md bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-[#8B8B9E] uppercase tracking-wide">
                          {doc.fileType}
                        </span>
                        <span className="text-[10px] text-[#5C5C6F]">
                          {formatSize(doc.fileSize)}
                        </span>
                        <span className="text-[10px] text-[#5C5C6F]">·</span>
                        <span className="text-[10px] text-[#5C5C6F]">
                          {new Date(doc.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); deleteDocument(doc._id); }}
                    className="absolute top-4 right-4 flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.04] border border-white/[0.06] opacity-0 group-hover:opacity-100 transition-all text-[#5C5C6F] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
