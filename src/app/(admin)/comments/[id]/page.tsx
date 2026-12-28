'use client';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, MessageSquare, Check, Undo2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { adminComments } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';
import { StatusPill } from '@/components/admin/ListControls';

export default function CommentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();

  const { data: comment, isLoading, isError, error } = useQuery({
    queryKey: ['admin', 'comments', id],
    queryFn: () => adminComments.get(id),
    enabled: !!id,
  });

  const resolveMut = useMutation({
    mutationFn: (resolved: boolean) => adminComments.resolve(id, resolved),
    onSuccess: (_d, resolved) => {
      qc.invalidateQueries({ queryKey: ['admin', 'comments'] });
      toast.success(resolved ? 'Marked as resolved' : 'Reopened');
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  if (isLoading) {
    return <div className="p-10 flex items-center justify-center text-gray-400"><Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading…</div>;
  }
  if (isError || !comment) {
    return <div className="p-10 text-rose-600">{(error as ApiError)?.message ?? 'Comment not found'}</div>;
  }

  const sch = comment.publishedPost?.schedule;

  return (
    <div className="p-10">
      <Link href="/comments" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Comments
      </Link>

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">@{comment.authorName}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {new Date(comment.commentedAt).toLocaleString()}
            {sch?.brand && <> · {sch.brand.name}</>}
            {sch?.socialAccount && <> · <span className="capitalize">{sch.socialAccount.platform}</span></>}
          </p>
        </div>
        <button onClick={() => resolveMut.mutate(!comment.resolved)}
          className={`inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-semibold ${
            comment.resolved
              ? 'border border-gray-200 text-gray-700 hover:bg-gray-50'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}>
          {comment.resolved
            ? <><Undo2 className="w-4 h-4" /> Reopen</>
            : <><Check className="w-4 h-4" /> Mark resolved</>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <MessageSquare className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">Message</span>
              {comment.label && <StatusPill status={comment.label.label} />}
              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                comment.resolved ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
              }`}>{comment.resolved ? 'Resolved' : 'Open'}</span>
            </div>
            <p className="text-gray-900 whitespace-pre-line">{comment.message}</p>
            {comment.label && (
              <div className="mt-4 text-xs text-gray-500">
                Sentiment confidence: <span className="font-mono">{Math.round(comment.label.confidence * 100)}%</span>
              </div>
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">Replies ({comment.replies?.length ?? 0})</h2>
            {(!comment.replies || comment.replies.length === 0) ? (
              <div className="text-sm text-gray-400 py-4">Belum ada reply.</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {comment.replies.map((r) => (
                  <div key={r.id} className="py-3">
                    <div className="text-sm">{r.message}</div>
                    <div className="text-xs text-gray-400 mt-1">{new Date(r.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Context</h2>
          <div className="space-y-4 text-sm">
            {sch && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Post</div>
                <Link href={`/posts/${sch.brand ? sch.brand.id : ''}`} className="text-indigo-600 hover:underline font-medium">
                  {sch.title}
                </Link>
              </div>
            )}
            {sch?.brand && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Brand</div>
                <Link href={`/brands/${sch.brand.id}`} className="text-indigo-600 hover:underline font-medium">
                  {sch.brand.name}
                </Link>
              </div>
            )}
            {sch?.socialAccount && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Platform</div>
                <div className="font-medium capitalize">{sch.socialAccount.platform}</div>
                <div className="text-xs text-gray-500">{sch.socialAccount.accountName}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
