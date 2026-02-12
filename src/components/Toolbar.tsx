'use client';

interface ToolbarProps {
  onValidate: () => void;
  onAIAnalyze: () => void;
  onGenerateCode: () => void;
  onExport: () => void;
  onSave: () => void;
  onLoad: () => void;
  onClear: () => void;
}

export default function Toolbar({
  onValidate,
  onAIAnalyze,
  onGenerateCode,
  onExport,
  onSave,
  onLoad,
  onClear,
}: ToolbarProps) {
  return (
    <div className="bg-gray-800 border-b border-gray-700 p-2 flex items-center gap-2">
      <button
        onClick={onValidate}
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium"
      >
        ✓ Validate
      </button>

      <button
        onClick={onAIAnalyze}
        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded text-sm font-medium"
      >
        🤖 AI Analyze
      </button>

      <button
        onClick={onGenerateCode}
        className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded text-sm font-medium"
      >
        ⚙️ Generate Code
      </button>

      <button
        onClick={onExport}
        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium"
      >
        ⬇ Export
      </button>

      {/* New Save/Load buttons */}
      <div className="h-6 w-px bg-gray-600 mx-1"></div>

      <button
        onClick={onSave}
        className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded text-sm font-medium"
      >
        💾 Save
      </button>

      <button
        onClick={onLoad}
        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded text-sm font-medium"
      >
        📂 Load
      </button>

      <div className="flex-1"></div>

      <button
        onClick={onClear}
        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-medium"
      >
        🗑️ Clear
      </button>
    </div>
  );
}