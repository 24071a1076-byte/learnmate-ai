'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, CheckCircle, Loader2, CloudUpload } from 'lucide-react';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

interface UploadedFile {
  file: File;
  status: 'pending' | 'uploading' | 'done' | 'error';
  documentId?: string;
  progress: number;
}

interface DocumentUploadProps {
  onUploadComplete?: (documentId: string) => void;
}

export function DocumentUpload({ onUploadComplete }: DocumentUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map((file) => ({
      file,
      status: 'pending' as const,
      progress: 0,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
    },
    maxSize: 10 * 1024 * 1024,
    onDropRejected: (rejections) => {
      rejections.forEach((r) => {
        if (r.errors[0]?.code === 'file-too-large') {
          toast.error(`${r.file.name} is too large (max 10MB)`);
        } else {
          toast.error(`${r.file.name} is not supported`);
        }
      });
    },
  });

  async function uploadFile(index: number) {
    const item = files[index];
    if (!item || item.status !== 'pending') return;

    setFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, status: 'uploading', progress: 30 } : f))
    );

    try {
      const formData = new FormData();
      formData.append('file', item.file);

      setFiles((prev) =>
        prev.map((f, i) => (i === index ? { ...f, progress: 60 } : f))
      );

      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error);
      }

      setFiles((prev) =>
        prev.map((f, i) =>
          i === index ? { ...f, status: 'done', progress: 100, documentId: data.data.id } : f
        )
      );

      toast.success(`Uploaded successfully`);
      onUploadComplete?.(data.data.id);
    } catch (err) {
      setFiles((prev) =>
        prev.map((f, i) => (i === index ? { ...f, status: 'error', progress: 0 } : f))
      );
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    }
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function uploadAll() {
    for (let i = 0; i < files.length; i++) {
      if (files[i].status === 'pending') {
        await uploadFile(i);
      }
    }
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-5">
      <div
        {...getRootProps()}
        className={cn(
          'relative cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-500 overflow-hidden',
          isDragActive
            ? 'border-indigo-500/50 bg-indigo-500/[0.06]'
            : 'border-white/[0.08] bg-white/[0.02] hover:border-white/[0.15] hover:bg-white/[0.03]'
        )}
      >
        <input {...getInputProps()} />

        {isDragActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] to-violet-500/[0.05]"
          />
        )}

        <motion.div
          animate={{ y: isDragActive ? -4 : 0, scale: isDragActive ? 1.02 : 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="relative flex flex-col items-center gap-4"
        >
          <div className={cn(
            'flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-300',
            isDragActive
              ? 'bg-indigo-500/20 text-indigo-400 shadow-lg shadow-indigo-500/10'
              : 'bg-white/[0.04] border border-white/[0.06] text-[#5C5C6F]'
          )}>
            <CloudUpload size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-white">
              {isDragActive ? 'Drop to upload' : 'Drop files here or click to browse'}
            </p>
            <p className="mt-1.5 text-xs text-[#5C5C6F]">
              PDF, DOCX, PPTX · Max 10MB per file
            </p>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2 overflow-hidden"
          >
            {files.map((item, index) => (
              <motion.div
                key={`${item.file.name}-${index}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="flex items-center gap-3 rounded-xl bg-white/[0.03] border border-white/[0.06] p-3.5"
              >
                <div className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
                  item.status === 'done' ? 'bg-emerald-500/10' : 'bg-indigo-500/10'
                )}>
                  {item.status === 'done' ? (
                    <CheckCircle size={16} className="text-emerald-400" />
                  ) : (
                    <FileText size={16} className="text-indigo-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-white">{item.file.name}</p>
                  <p className="text-[11px] text-[#5C5C6F]">{formatSize(item.file.size)}</p>
                  {item.status === 'uploading' && (
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${item.progress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {item.status === 'uploading' && (
                    <Loader2 size={15} className="animate-spin text-indigo-400" />
                  )}
                  {item.status !== 'uploading' && (
                    <button
                      onClick={() => removeFile(index)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-[#5C5C6F] hover:text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}

            {files.some((f) => f.status === 'pending') && (
              <motion.button
                onClick={uploadAll}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-500 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-400 transition-colors"
              >
                <Upload size={15} />
                Upload {files.filter((f) => f.status === 'pending').length} file{files.filter((f) => f.status === 'pending').length > 1 ? 's' : ''}
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
