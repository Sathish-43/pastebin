import { Suspense } from 'react';
import CreatePaste from "./components/CreatePaste";
import PastesList from "./components/PastesList";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="mb-2">
            <h1 className="text-4xl font-bold text-gray-900">PasteBin Lite</h1>
          </div>
          <p className="text-gray-600 text-lg">Share text securely with optional expiration and view limits</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create Paste Section - Takes 2 columns on large screens */}
          <div className="lg:col-span-2">
            <CreatePaste />
          </div>
          
          {/* Pastes List Section */}
          <div className="lg:col-span-1">
            <Suspense fallback={
              <div className="bg-white rounded-lg shadow border border-gray-200 p-8 text-center">
                <div className="inline-flex items-center gap-2 text-gray-600">
                  <div className="animate-spin">⏳</div>
                  Loading pastes...
                </div>
              </div>
            }>
              <PastesList />
            </Suspense>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Secure Sharing</h3>
            <p className="text-gray-600 text-sm">Your pastes are stored securely and can be shared via link</p>
          </div>

          <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Auto-Expiry</h3>
            <p className="text-gray-600 text-sm">Set time-to-live for your pastes to auto-delete</p>
          </div>

          <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">View Limits</h3>
            <p className="text-gray-600 text-sm">Control how many times your paste can be viewed</p>
          </div>
        </div>
      </div>
    </div>
  );
}
