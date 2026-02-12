'use client';

import { AIAnalysis } from '@/lib/ai';

interface AIAnalysisPanelProps {
  analysis: AIAnalysis | null;
  loading: boolean;
  onClose: () => void;
}

export default function AIAnalysisPanel({ analysis, loading, onClose }: AIAnalysisPanelProps) {
  if (loading) {
    return (
      <div 
        style={{ 
          position: 'fixed', 
          inset: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          zIndex: 9999,
        }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          padding: '40px',
          textAlign: 'center',
        }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid #E5E7EB',
            borderTop: '4px solid #3B82F6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px',
          }}></div>
          <p style={{ fontSize: '16px', color: '#6B7280' }}>Analyzing workflow with AI...</p>
          <style jsx>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  const ScoreBar = ({ label, score }: { label: string; score: number }) => {
    const getColor = () => {
      if (score >= 80) return '#10B981';
      if (score >= 60) return '#F59E0B';
      return '#EF4444';
    };

    return (
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>{label}</span>
          <span style={{ fontSize: '14px', fontWeight: '700', color: getColor() }}>{score}/100</span>
        </div>
        <div style={{
          height: '10px',
          backgroundColor: '#E5E7EB',
          borderRadius: '5px',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${score}%`,
            backgroundColor: getColor(),
            transition: 'width 1s ease-out',
          }}></div>
        </div>
      </div>
    );
  };

  return (
    <div 
      style={{ 
        position: 'fixed', 
        inset: 0, 
        backgroundColor: 'rgba(0,0,0,0.5)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        zIndex: 9999,
        padding: '20px',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        width: '90%',
        maxWidth: '900px',
        maxHeight: '85vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: '24px',
          borderBottom: '2px solid #E5E7EB',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#F9FAFB',
        }}>
          <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#111827', margin: 0 }}>
            🤖 AI Workflow Analysis
          </h2>
          <button
            onClick={onClose}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#EF4444',
              color: '#FFFFFF',
              fontSize: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
        }}>
          {/* Summary */}
          {analysis.summary && (
            <div style={{
              marginBottom: '24px',
              padding: '20px',
              backgroundColor: '#F0F9FF',
              border: '1px solid #BFDBFE',
              borderRadius: '8px',
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1E40AF', marginBottom: '12px', margin: 0 }}>
                📊 Summary
              </h3>
              <p style={{ fontSize: '14px', color: '#1E40AF', lineHeight: '1.6', margin: 0 }}>
                {analysis.summary}
              </p>
            </div>
          )}

          {/* Scores Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '16px',
            marginBottom: '24px',
          }}>
            {/* Security Score */}
            {analysis.securityScore !== undefined && (
              <div style={{
                padding: '20px',
                backgroundColor: '#FEF2F2',
                border: '2px solid #EF4444',
                borderRadius: '8px',
              }}>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#EF4444', marginBottom: '12px' }}>
                  🔒 Security Score
                </div>
                <ScoreBar label="Security" score={typeof analysis.securityScore === 'number' ? analysis.securityScore : analysis.securityScore.overall} />
              </div>
            )}

            {/* Cost Estimate */}
            {analysis.costEstimate && (
              <div style={{
                padding: '20px',
                backgroundColor: '#F0FDF4',
                border: '2px solid #10B981',
                borderRadius: '8px',
              }}>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#10B981', marginBottom: '12px' }}>
                  💰 Cost Estimate
                </div>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#065F46' }}>
                  ${typeof analysis.costEstimate === 'number' ? analysis.costEstimate : analysis.costEstimate.total}/mo
                </div>
                {typeof analysis.costEstimate !== 'number' && (
                  <>
                    <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '8px' }}>
                      Compute: ${analysis.costEstimate.compute} • Storage: ${analysis.costEstimate.storage}
                    </div>
                    {analysis.costEstimate.potentialSavings > 0 && (
                      <div style={{ fontSize: '12px', color: '#10B981', marginTop: '4px', fontWeight: '600' }}>
                        💡 Potential savings: ${analysis.costEstimate.potentialSavings}/mo
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Performance Score */}
            {analysis.performanceScore !== undefined && (
              <div style={{
                padding: '20px',
                backgroundColor: '#EFF6FF',
                border: '2px solid #3B82F6',
                borderRadius: '8px',
              }}>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#3B82F6', marginBottom: '12px' }}>
                  ⚡ Performance Score
                </div>
                <ScoreBar label="Performance" score={typeof analysis.performanceScore === 'number' ? analysis.performanceScore : analysis.performanceScore.overall} />
              </div>
            )}
          </div>

          {/* Security Issues */}
          {analysis.securityIssues && analysis.securityIssues.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>
                🔒 Security Issues
              </h3>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#374151', fontSize: '14px', lineHeight: '1.8' }}>
                {analysis.securityIssues.map((issue, idx) => (
                  <li key={idx}>{issue}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Cost Optimizations */}
          {analysis.costOptimizations && analysis.costOptimizations.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>
                💰 Cost Optimizations
              </h3>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#374151', fontSize: '14px', lineHeight: '1.8' }}>
                {analysis.costOptimizations.map((opt, idx) => (
                  <li key={idx}>{opt}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Performance Suggestions */}
          {analysis.performanceSuggestions && analysis.performanceSuggestions.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>
                ⚡ Performance Suggestions
              </h3>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#374151', fontSize: '14px', lineHeight: '1.8' }}>
                {analysis.performanceSuggestions.map((sug, idx) => (
                  <li key={idx}>{sug}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Best Practices */}
          {analysis.bestPractices && analysis.bestPractices.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>
                ✅ Best Practices
              </h3>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#374151', fontSize: '14px', lineHeight: '1.8' }}>
                {analysis.bestPractices.map((practice, idx) => (
                  <li key={idx}>{practice}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px',
          borderTop: '2px solid #E5E7EB',
          backgroundColor: '#F9FAFB',
          display: 'flex',
          justifyContent: 'center',
        }}>
          <button
            onClick={onClose}
            style={{
              backgroundColor: '#3B82F6',
              color: '#FFFFFF',
              padding: '10px 24px',
              borderRadius: '8px',
              fontWeight: '600',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Close & Return to Canvas
          </button>
        </div>
      </div>
    </div>
  );
}