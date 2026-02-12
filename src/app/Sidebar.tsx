'use client';

import { useState } from 'react';

const components = [
  { type: 'frontend', label: 'Frontend', icon: '🖥️', color: '#3B82F6', description: 'Web UI layer' },
  { type: 'backend', label: 'Backend', icon: '⚙️', color: '#10B981', description: 'API service' },
  { type: 'database', label: 'Database', icon: '🗄️', color: '#A855F7', description: 'Data storage' },
  { type: 'ingress', label: 'Ingress', icon: '🌐', color: '#F97316', description: 'External access' },
  { type: 'config', label: 'Config', icon: '📝', color: '#6B7280', description: 'Configuration' },
];

export default function Sidebar() {
  const [draggedType, setDraggedType] = useState<string | null>(null);

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    setDraggedType(nodeType);
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDragEnd = () => {
    setDraggedType(null);
  };

  return (
    <div style={{
      width: '280px',
      backgroundColor: '#F9FAFB',
      borderRight: '1px solid #E5E7EB',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'auto',
    }}>
      {/* Header */}
      <div style={{
        padding: '20px',
        borderBottom: '1px solid #E5E7EB',
        backgroundColor: '#FFFFFF',
      }}>
        <h3 style={{
          fontSize: '16px',
          fontWeight: '700',
          color: '#111827',
          marginBottom: '4px',
        }}>
          Components
        </h3>
        <p style={{
          fontSize: '13px',
          color: '#6B7280',
          margin: 0,
        }}>
          Drag onto canvas
        </p>
      </div>

      {/* Component List */}
      <div style={{ padding: '16px' }}>
        <div style={{
          fontSize: '11px',
          fontWeight: '700',
          color: '#6B7280',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '12px',
          paddingLeft: '8px',
        }}>
          Core Components
        </div>

        {components.map((component) => (
          <div
            key={component.type}
            draggable
            onDragStart={(e) => onDragStart(e, component.type)}
            onDragEnd={onDragEnd}
            style={{
              padding: '12px 16px',
              marginBottom: '8px',
              borderRadius: '8px',
              cursor: 'grab',
              backgroundColor: draggedType === component.type ? '#EFF6FF' : '#FFFFFF',
              border: draggedType === component.type 
                ? `2px solid ${component.color}` 
                : '2px solid #E5E7EB',
              transition: 'all 0.2s',
              boxShadow: draggedType === component.type 
                ? '0 4px 6px rgba(0,0,0,0.1)' 
                : '0 1px 2px rgba(0,0,0,0.05)',
            }}
            onMouseEnter={(e) => {
              if (draggedType !== component.type) {
                e.currentTarget.style.borderColor = component.color;
                e.currentTarget.style.backgroundColor = '#FAFAFA';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
              }
            }}
            onMouseLeave={(e) => {
              if (draggedType !== component.type) {
                e.currentTarget.style.borderColor = '#E5E7EB';
                e.currentTarget.style.backgroundColor = '#FFFFFF';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
              }
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                fontSize: '24px',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '6px',
                backgroundColor: `${component.color}15`,
              }}>
                {component.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '2px',
                }}>
                  {component.label}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#6B7280',
                }}>
                  {component.description}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tips Section */}
      <div style={{
        margin: '16px',
        padding: '16px',
        backgroundColor: '#EFF6FF',
        border: '1px solid #BFDBFE',
        borderRadius: '8px',
      }}>
        <div style={{
          fontSize: '13px',
          fontWeight: '600',
          color: '#1E40AF',
          marginBottom: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}>
          💡 Quick Tips
        </div>
        <ul style={{
          fontSize: '12px',
          color: '#1E40AF',
          margin: 0,
          paddingLeft: '20px',
          lineHeight: '1.6',
        }}>
          <li>Drag components to canvas</li>
          <li>Click to edit properties</li>
          <li>Connect with drag handles</li>
          <li>Use AI Analyze for insights</li>
        </ul>
      </div>
    </div>
  );
}