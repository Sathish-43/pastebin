import Link from 'next/link';
import dbConnect from '@/lib/db';
import Paste from '@/lib/models/Paste';

export default async function PastesList() {
  try {
    await dbConnect();

    // Fetch recent pastes (limit to 20, sorted by creation date)
    const pastes = await Paste.find()
      .sort({ created_at: -1 })
      .limit(20)
      .lean();

    if (pastes.length === 0) {
      return (
        <div className="bg-white rounded-lg shadow border border-gray-200 p-12 text-center">
          <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-gray-600 font-medium">No pastes yet</p>
          <p className="text-gray-500 text-sm mt-1">Create your first paste to get started</p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Latest Pastes</h3>
          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">{pastes.length}</span>
        </div>

        {/* Pastes */}
        {pastes.map((paste) => {
          const pasteId = paste._id.toString();
          const preview = paste.content.substring(0, 80).replace(/\n/g, ' ') + (paste.content.length > 80 ? '...' : '');
          const createdAt = new Date(paste.created_at);
          let statusBadge = { text: 'Active', color: 'bg-green-100 text-green-700' };
          let isUnavailable = false;

          // Check if expired
          if (paste.expires_at && new Date(paste.expires_at) <= new Date()) {
            statusBadge = { text: 'Expired', color: 'bg-red-100 text-red-700' };
            isUnavailable = true;
          }
          // Check if view limit exceeded
          else if (paste.max_views && paste.view_count >= paste.max_views) {
            statusBadge = { text: 'Limit Reached', color: 'bg-yellow-100 text-yellow-700' };
            isUnavailable = true;
          }

          const content = (
            <div className={`bg-white rounded-lg shadow border border-gray-200 hover:shadow-md hover:border-indigo-300 transition duration-200 p-4 ${isUnavailable ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}>
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2.5 py-1 rounded text-xs font-semibold ${statusBadge.color}`}>
                      {statusBadge.text}
                    </span>
                  </div>
                  <p className="text-gray-900 text-sm font-mono truncate text-xs">{pasteId}</p>
                  <p className="text-gray-700 text-sm mt-2 line-clamp-2">{preview}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 border-t border-gray-100 pt-3">
                <div className="flex gap-4">
                  <span>{createdAt.toLocaleDateString()}</span>
                  {paste.max_views && (
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      {paste.view_count}/{paste.max_views}
                    </span>
                  )}
                  {paste.expires_at && (
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {new Date(paste.expires_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <span className="text-gray-400">{Math.round(paste.content.length / 1024)} KB</span>
              </div>
            </div>
          );

          return isUnavailable ? (
            <div key={pasteId}>{content}</div>
          ) : (
            <Link key={pasteId} href={`/p/${pasteId}`}>
              {content}
            </Link>
          );
        })}
      </div>
    );
  } catch (error) {
    console.error('Error fetching pastes:', error);
    return (
      <div className="bg-white rounded-lg shadow border border-red-200 p-6 text-center">
        <p className="text-red-600 font-medium">Error loading pastes</p>
        <p className="text-red-500 text-sm mt-1">Please try again later</p>
      </div>
    );
  }
}
