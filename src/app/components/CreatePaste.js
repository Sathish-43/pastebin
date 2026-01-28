'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CreatePaste() {
  const router = useRouter();
  const [content, setContent] = useState('');
  const [ttl, setTtl] = useState('');
  const [maxViews, setMaxViews] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [shareUrl, setShareUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    setShareUrl('');

    try {
      const payload = {
        content,
        ...(ttl && { ttl_seconds: parseInt(ttl, 10) }),
        ...(maxViews && { max_views: parseInt(maxViews, 10) }),
      };

      const response = await fetch('/api/pastes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to create paste');
        return;
      }

      setSuccess('Paste created successfully!');
      setShareUrl(data.url);
      setContent('');
      setTtl('');
      setMaxViews('');
      
      // Refresh page after 2 seconds
      setTimeout(() => {
        router.refresh();
      }, 2000);
    } catch (err) {
      setError('An error occurred: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    alert('Link copied to clipboard!');
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 px-8 py-6">
        <h2 className="text-2xl font-bold text-white">Create New Paste</h2>
        <p className="text-indigo-100 text-sm mt-1">Share text with optional expiry and view limits</p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {/* Content textarea */}
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-3">
            Content <span className="text-red-500">*</span>
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            placeholder="Paste your text here..."
            className="w-full h-56 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none font-mono text-sm text-gray-900 bg-white"
          />
          <p className="text-gray-500 text-xs mt-2">Required field</p>
        </div>

        {/* Options grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              TTL (seconds)
            </label>
            <input
              type="number"
              value={ttl}
              onChange={(e) => setTtl(e.target.value)}
              placeholder="3600"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm text-gray-900 bg-white"
            />
            <p className="text-gray-500 text-xs mt-2">e.g., 3600 for 1 hour</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Max Views
            </label>
            <input
              type="number"
              value={maxViews}
              onChange={(e) => setMaxViews(e.target.value)}
              placeholder="5"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm text-gray-900 bg-white"
            />
            <p className="text-gray-500 text-xs mt-2">Leave blank for unlimited</p>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <span className="text-red-600 font-semibold text-lg">⚠</span>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition duration-200 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Creating...
            </>
          ) : (
            <>✓ Create Paste</>
          )}
        </button>
      </form>

      {/* Success message with share URL */}
      {success && shareUrl && (
        <div className="border-t border-gray-200 bg-green-50 px-8 py-6">
          <div className="flex items-start gap-3 mb-4">
            <span className="text-green-600 font-bold text-lg">✓</span>
            <div>
              <h3 className="font-semibold text-green-900">{success}</h3>
              <p className="text-green-700 text-sm mt-1">Your paste will refresh shortly</p>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 px-4 py-2.5 border border-green-300 rounded-lg bg-white text-gray-700 font-mono text-sm"
            />
            <button
              onClick={copyToClipboard}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2.5 rounded-lg transition duration-200"
            >
              Copy
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
