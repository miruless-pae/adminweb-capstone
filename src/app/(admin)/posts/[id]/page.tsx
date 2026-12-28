'use client';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Loader2, Calendar } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminPosts } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';
import { StatusPill } from '@/components/admin/ListControls';

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: post, isLoading, isError, error } = useQuery({
    queryKey: ['admin', 'posts', id],
    queryFn: () => adminPosts.get(id),
    enabled: !!id,
  });

  if (isLoading) {
    return <div className="p-10 flex items-center justify-center text-gray-400"><Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading…</div>;
  }
  if (isError || !post) {
    return <div className="p-10 text-rose-600">{(error as ApiError)?.message ?? 'Post not found'}</div>;
  }

  return (
    <div className="p-10">
      <Link href="/posts" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Posts
      </Link>

      <div className="flex items-start justify-between mb-8">
        <div className="min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <StatusPill status={post.status} />
            <span className="text-xs text-gray-400 capitalize">{post.postType}</span>
          </div>
          <h1 className="text-3xl font-bold">{post.title}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {post.brand?.name ?? '—'} · {post.socialAccount?.accountName ?? '—'} ({post.socialAccount?.platform ?? '—'})
          </p>
        </div>
        {post.publishedPost?.platformUrl && (
          <a href={post.publishedPost.platformUrl} target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-2 h-10 px-4 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700">
            View on platform <ArrowUpRight className="w-4 h-4" />
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Schedule</h2>
          <div className="space-y-3 text-sm">
            <Row label="Status" value={post.status} />
            <Row label="Post type" value={post.postType} />
            <Row label="Scheduled at" value={post.scheduledAt ? new Date(post.scheduledAt).toLocaleString() : '—'} />
            <Row label="Published at" value={post.publishedAt ? new Date(post.publishedAt).toLocaleString() : '—'} />
            <Row label="Created" value={new Date(post.createdAt).toLocaleString()} />
          </div>

          {post.publishedPost && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <h3 className="font-semibold mb-3 flex items-center gap-2"><Calendar className="w-4 h-4" /> Published post</h3>
              <div className="space-y-2 text-sm">
                <Row label="Platform URL" value={post.publishedPost.platformUrl ?? '—'} />
              </div>
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Context</h2>
          <div className="space-y-4 text-sm">
            {post.brand && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Brand</div>
                <Link href={`/brands/${post.brand.id}`} className="text-indigo-600 hover:underline font-medium">
                  {post.brand.name}
                </Link>
                <div className="text-xs text-gray-500">{post.brand.industry ?? '—'}</div>
              </div>
            )}
            {post.socialAccount && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Social account</div>
                <div className="font-medium">{post.socialAccount.accountName}</div>
                <div className="text-xs text-gray-500 capitalize">{post.socialAccount.platform} · {post.socialAccount.status}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-gray-500 w-32 shrink-0">{label}</span>
      <span className="text-gray-900 font-medium break-all">{value}</span>
    </div>
  );
}
