'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { ComponentType } from '@/types/workflow';

const componentColors: Record<ComponentType, { bg: string; border: string; text: string }> = {
  frontend: { bg: '#EFF6FF', border: '#3B82F6', text: '#1E40AF' },
  backend: { bg: '#F0FDF4', border: '#10B981', text: '#065F46' },
  database: { bg: '#FAF5FF', border: '#A855F7', text: '#6B21A8' },
  ingress: { bg: '#FFF7ED', border: '#F97316', text: '#9A3412' },
  config: { bg: '#F9FAFB', border: '#6B7280', text: '#374151' },
};

const componentIcons: Record<ComponentType, string> = {
  frontend: '🖥️',
  backend: '⚙️',
  database: '🗄️',
  ingress: '🌐',
  config: '📝',
};

function ComponentNode({ data }: NodeProps) {
  const { type, label, properties } = data;
  const colors = componentColors[type as ComponentType] || componentColors.config;
  const icon = componentIcons[type as ComponentType] || '📦';

  const isConfigured = properties && (
    (type === 'frontend' || type === 'backend') ? !!properties.image :
    type === 'database' ? !!properties.storage :
    type === 'ingress' ? !!properties.domain :
    true
  );

  return (
    <div style={{
      backgroundColor: colors.bg,
      borderRadius: '12px',
      padding: '16px 20px',
      minWidth: '200px',
      maxWidth: '240px',
      border: `1.5px solid ${colors.border}`,
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
      position: 'relative',
      transition: 'all 0.2s ease',
    }}>
      <Handle 
        type="target" 
        position={Position.Top}
        style={{
          width: '12px',
          height: '12px',
          backgroundColor: colors.border,
          border: '2px solid white',
        }}
      />
      
      {isConfigured && (
        <div style={{
          position: 'absolute',
          top: '-8px',
          right: '-8px',
          backgroundColor: '#10B981',
          color: '#FFFFFF',
          borderRadius: '50%',
          width: '24px',
          height: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '12px',
          fontWeight: 'bold',
          border: '2px solid white',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        }}>
          ✓
        </div>
      )}
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          fontSize: '32px',
          lineHeight: '1',
          flexShrink: 0,
        }}>
          {icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: '11px',
            fontWeight: '700',
            color: colors.text,
            opacity: 0.7,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '4px',
          }}>
            {type}
          </div>
          <div style={{
            fontSize: '15px',
            fontWeight: '600',
            color: colors.text,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {label || 'Untitled'}
          </div>
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Bottom}
        style={{
          width: '12px',
          height: '12px',
          backgroundColor: colors.border,
          border: '2px solid white',
        }}
      />
    </div>
  );
}

export default memo(ComponentNode);