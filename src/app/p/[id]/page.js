import { notFound } from 'next/navigation';
import dbConnect from '@/lib/db';
import Paste from '@/lib/models/Paste';
import PasteActions from '../../components/PasteActions';

function getTestNow(headers) {
  if (process.env.TEST_MODE === '1') {
    const testNowMs = headers.get('x-test-now-ms');
    if (testNowMs) {
      return new Date(parseInt(testNowMs));
    }
  }
  return new Date();
}

function isExpired(expires_at, now) {
  if (!expires_at) return false;
  return new Date(expires_at) <= now;
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

export default async function Page({ params }) {
  try {
    await dbConnect();

    const { id } = await params;
    const paste = await Paste.findById(id);

    if (!paste) {
      notFound();
    }

    // Get test now if in test mode
    const headers = new Headers();
    const now = getTestNow(headers);

    // Check if expired
    if (isExpired(paste.expires_at, now)) {
      notFound();
    }

    // Check if view limit exceeded
    if (paste.max_views && paste.view_count >= paste.max_views) {
      notFound();
    }

    // Increment view count
    paste.view_count += 1;
    await paste.save();
    
    const pasteId = paste._id.toString();
    const createdAt = new Date(paste.created_at);
    const updatedAt = new Date(paste.updated_at || paste.created_at);

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Paste Viewer</h1>
              <p className="text-gray-600 text-sm mt-1">ID: <span className="font-mono">{pasteId}</span></p>
            </div>
            <a
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2 text-indigo-600 hover:text-indigo-700 font-medium transition"
            >
              ← Back to Home
            </a>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto px-6 py-8">
          {/* Metadata Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow p-4 border-l-4 border-blue-500">
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Views</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{paste.view_count}</p>
              {paste.max_views && <p className="text-gray-500 text-sm mt-1">Limit: {paste.max_views}</p>}
            </div>
            <div className="bg-white rounded-lg shadow p-4 border-l-4 border-green-500">
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Created</p>
              <p className="text-gray-900 mt-1 text-sm">{createdAt.toLocaleString()}</p>
            </div>
            {paste.expires_at && (
              <div className="bg-white rounded-lg shadow p-4 border-l-4 border-orange-500">
                <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Expires</p>
                <p className="text-gray-900 mt-1 text-sm">{new Date(paste.expires_at).toLocaleString()}</p>
              </div>
            )}
            <div className="bg-white rounded-lg shadow p-4 border-l-4 border-purple-500">
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Size</p>
              <p className="text-gray-900 mt-1 text-sm">{(paste.content.length / 1024).toFixed(2)} KB</p>
            </div>
          </div>

          {/* Content */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Content</h2>
              <div className="text-xs text-gray-500 font-mono">{paste.content.length} characters</div>
            </div>
            <pre className="bg-gray-900 text-gray-100 p-6 overflow-x-auto font-mono text-sm leading-relaxed">
              <code>{escapeHtml(paste.content)}</code>
            </pre>
          </div>

          {/* Actions */}
          <PasteActions pasteId={pasteId} content={paste.content} />
        </div>
      </div>
    );
  } catch (error) {
    console.error('Error fetching paste:', error);
    notFound();
  }
}
