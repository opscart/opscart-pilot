'use client';

import { useState } from 'react';
import { GeneratedCode } from '@/lib/codegen';

interface CodePreviewProps {
  code: GeneratedCode;
  onClose: () => void;
  onDownload: () => void;
}

export default function CodePreview({ code, onClose, onDownload }: CodePreviewProps) {
  const [selectedTab, setSelectedTab] = useState<'yaml' | 'helm' | 'readme'>('yaml');
  const [selectedFile, setSelectedFile] = useState<string>('deployments-0');
  const [copied, setCopied] = useState(false);

  const tabs = [
    { id: 'yaml', label: '📄 Kubernetes YAML', icon: '⚙️' },
    { id: 'helm', label: '📦 Helm Chart', icon: '⎈' },
    { id: 'readme', label: '📖 README', icon: '📝' },
  ];

  const getYAMLFiles = () => {
    const files: Array<{ key: string; label: string; content: string }> = [];
    
    code.yaml.deployments.forEach((content, idx) => {
      files.push({ key: `deployments-${idx}`, label: `Deployment ${idx + 1}`, content });
    });
    code.yaml.services.forEach((content, idx) => {
      files.push({ key: `services-${idx}`, label: `Service ${idx + 1}`, content });
    });
    code.yaml.configmaps.forEach((content, idx) => {
      files.push({ key: `configmaps-${idx}`, label: `ConfigMap ${idx + 1}`, content });
    });
    code.yaml.secrets.forEach((content, idx) => {
      files.push({ key: `secrets-${idx}`, label: `Secret ${idx + 1}`, content });
    });
    code.yaml.ingresses.forEach((content, idx) => {
      files.push({ key: `ingresses-${idx}`, label: `Ingress ${idx + 1}`, content });
    });

    return files;
  };

  const getHelmFiles = () => {
    const files: Array<{ key: string; label: string; content: string }> = [
      { key: 'chart', label: 'Chart.yaml', content: code.helm.chartYaml },
      { key: 'values', label: 'values.yaml', content: code.helm.valuesYaml },
    ];

    Object.entries(code.helm.templates).forEach(([filename, content]) => {
      files.push({ key: `template-${filename}`, label: `templates/${filename}`, content });
    });

    return files;
  };

  const getCurrentContent = () => {
    if (selectedTab === 'readme') {
      return code.readme;
    } else if (selectedTab === 'yaml') {
      const files = getYAMLFiles();
      const file = files.find(f => f.key === selectedFile);
      return file?.content || '';
    } else {
      const files = getHelmFiles();
      const file = files.find(f => f.key === selectedFile);
      return file?.content || '';
    }
  };

  const handleCopy = async () => {
    const content = getCurrentContent();
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      alert('Failed to copy to clipboard');
    }
  };

  const files = selectedTab === 'yaml' ? getYAMLFiles() : selectedTab === 'helm' ? getHelmFiles() : [];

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
      <div 
        style={{ 
          backgroundColor: '#FFFFFF', 
          borderRadius: '12px', 
          width: '90%',
          maxWidth: '1400px',
          height: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '2px solid #E5E7EB',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#F9FAFB',
        }}>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', margin: 0 }}>
            ⚙️ Generated Kubernetes Code
          </h2>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={onDownload}
              style={{
                backgroundColor: '#10B981',
                color: '#FFFFFF',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: '700',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              ⬇️ Download All
            </button>
            <button
              onClick={onClose}
              style={{
                color: '#FFFFFF',
                fontSize: '20px',
                fontWeight: 'bold',
                backgroundColor: '#EF4444',
                borderRadius: '8px',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          gap: '4px',
          padding: '12px 24px',
          backgroundColor: '#F9FAFB',
          borderBottom: '1px solid #E5E7EB',
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setSelectedTab(tab.id as any);
                if (tab.id === 'yaml') setSelectedFile('deployments-0');
                else if (tab.id === 'helm') setSelectedFile('chart');
              }}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px',
                backgroundColor: selectedTab === tab.id ? '#3B82F6' : 'transparent',
                color: selectedTab === tab.id ? '#FFFFFF' : '#6B7280',
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden', minHeight: 0 }}>
          {/* File List */}
          {selectedTab !== 'readme' && (
            <div style={{
              width: '250px',
              backgroundColor: '#F9FAFB',
              borderRight: '1px solid #E5E7EB',
              overflowY: 'auto',
              padding: '12px',
            }}>
              <div style={{ fontSize: '12px', fontWeight: '700', color: '#6B7280', marginBottom: '8px', padding: '4px 8px' }}>
                FILES
              </div>
              {files.map(file => (
                <button
                  key={file.key}
                  onClick={() => setSelectedFile(file.key)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    marginBottom: '4px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: '13px',
                    fontWeight: '500',
                    backgroundColor: selectedFile === file.key ? '#3B82F6' : 'transparent',
                    color: selectedFile === file.key ? '#FFFFFF' : '#374151',
                  }}
                >
                  {file.label}
                </button>
              ))}
            </div>
          )}

          {/* Code Display */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
            {/* Copy Button Bar */}
            <div style={{
              padding: '12px 24px',
              backgroundColor: '#1F2937',
              borderBottom: '1px solid #374151',
              display: 'flex',
              justifyContent: 'flex-end',
            }}>
              <button
                onClick={handleCopy}
                style={{
                  backgroundColor: copied ? '#10B981' : '#3B82F6',
                  color: '#FFFFFF',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  fontWeight: '600',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                {copied ? '✓ Copied!' : '📋 Copy Code'}
              </button>
            </div>

            {/* Code Content - Scrollable */}
            <div style={{ 
              flex: 1, 
              overflowY: 'auto', 
              backgroundColor: '#1F2937', 
              padding: '24px',
              minHeight: 0,
            }}>
              <pre style={{
                margin: 0,
                fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
                fontSize: '13px',
                lineHeight: '1.6',
                color: '#E5E7EB',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}>
                {getCurrentContent()}
              </pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px',
          borderTop: '2px solid #E5E7EB',
          backgroundColor: '#F9FAFB',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{ fontSize: '12px', color: '#6B7280' }}>
            💡 Tip: Use the Copy button to copy individual files, or Download All for the complete package
          </div>
          <div style={{ fontSize: '12px', color: '#6B7280', fontWeight: '500' }}>
            Generated by OpsCart Pilot
          </div>
        </div>
      </div>
    </div>
  );
}