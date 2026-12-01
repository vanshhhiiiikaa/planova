
"use client";

import { Sparkles, LoaderCircle } from "lucide-react";

export default function AIExtractor({
  input,
  setInput,
  extractTasks,
  loading,
  error,
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mt-8">

      <div className="flex items-center gap-2">
        <Sparkles className="text-violet-600" />

        <h2 className="text-xl font-semibold">
          AI Task Extraction
        </h2>
      </div>

      <p className="text-gray-500 mt-2">
        Turn emails, messages and notes into actionable tasks.
      </p>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Paste your email, message or notes here..."
        className="w-full h-36 border border-gray-300 rounded-lg p-4 mt-5 outline-none focus:border-violet-500 resize-none"
      />

      <button
        onClick={extractTasks}
        disabled={loading || !input.trim()}
        className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-lg mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
            Extracting Tasks...
          </>
        ) : (
          <>
            <Sparkles size={18} />
            Extract Tasks
          </>
        )}
      </button>

      {error && (
        <p role="alert" className="text-red-600 mt-3 text-sm">
          {error}
        </p>
      )}

    </div>
  );
}
