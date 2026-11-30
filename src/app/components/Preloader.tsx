import React from 'react';

export function Preloader() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/35 backdrop-blur-sm" role="status" aria-label="Loading">
      <div className="rounded-2xl bg-white px-6 py-5 shadow-2xl flex items-center gap-3">
        <span className="h-5 w-5 rounded-full border-2 border-blue-200 border-t-blue-600 animate-spin" />
        <span className="text-sm font-medium text-slate-700">Working...</span>
      </div>
    </div>
  );
}