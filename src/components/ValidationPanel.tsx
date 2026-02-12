'use client';

import { ValidationIssue } from '@/lib/validation';

interface ValidationPanelProps {
  issues: ValidationIssue[];
  onClose: () => void;
}

export default function ValidationPanel({ issues, onClose }: ValidationPanelProps) {
  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-900 text-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <h2 className="text-xl font-bold">Workflow Validation</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="p-4 overflow-y-auto max-h-[60vh]">
          {issues.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-xl font-bold text-green-500 mb-2">
                Workflow is Valid!
              </h3>
              <p className="text-gray-400">
                All components are properly configured and connected.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {errors.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-red-500 mb-2">
                    ❌ Errors ({errors.length})
                  </h3>
                  <div className="space-y-2">
                    {errors.map((issue, idx) => (
                      <div
                        key={idx}
                        className="bg-red-900 bg-opacity-30 border border-red-700 rounded p-3 text-sm"
                      >
                        {issue.message}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {warnings.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-yellow-500 mb-2">
                    ⚠️ Warnings ({warnings.length})
                  </h3>
                  <div className="space-y-2">
                    {warnings.map((issue, idx) => (
                      <div
                        key={idx}
                        className="bg-yellow-900 bg-opacity-30 border border-yellow-700 rounded p-3 text-sm"
                      >
                        {issue.message}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-700 flex justify-between items-center">
          <div className="text-sm text-gray-400">
            {issues.length === 0 ? (
              'Ready to generate code!'
            ) : (
              `${errors.length} error(s), ${warnings.length} warning(s)`
            )}
          </div>
          <button
            onClick={onClose}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}