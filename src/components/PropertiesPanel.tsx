'use client';

import { ComponentType, ComponentProperties } from '@/types/workflow';

interface PropertiesPanelProps {
  nodeId: string | null;
  nodeType: ComponentType | null;
  properties: ComponentProperties | null;
  onUpdate: (properties: ComponentProperties) => void;
  onClose: () => void;
}

const componentColors: Record<ComponentType, string> = {
  frontend: '#3B82F6',
  backend: '#10B981',
  database: '#A855F7',
  ingress: '#F97316',
  config: '#6B7280',
};

const componentIcons: Record<ComponentType, string> = {
  frontend: '🖥️',
  backend: '⚙️',
  database: '🗄️',
  ingress: '🌐',
  config: '📝',
};

// Move InputField OUTSIDE the component to prevent recreation
const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  fontSize: '14px',
  border: '2px solid #E5E7EB',
  borderRadius: '6px',
  backgroundColor: '#FFFFFF',
  color: '#111827',
  outline: 'none',
  transition: 'border-color 0.2s',
};

const labelStyle = {
  display: 'block',
  fontSize: '13px',
  fontWeight: '600',
  color: '#374151',
  marginBottom: '6px',
};

export default function PropertiesPanel({
  nodeId,
  nodeType,
  properties,
  onUpdate,
  onClose,
}: PropertiesPanelProps) {
  if (!nodeId || !nodeType || !properties) {
    return (
      <div style={{
        width: '320px',
        backgroundColor: '#F9FAFB',
        borderLeft: '1px solid #E5E7EB',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>👈</div>
          <p style={{ fontSize: '14px', color: '#6B7280', lineHeight: '1.5' }}>
            Select a component to edit its properties
          </p>
        </div>
      </div>
    );
  }

  const color = componentColors[nodeType];
  const icon = componentIcons[nodeType];

  const handleChange = (field: string, value: any) => {
    onUpdate({ ...properties, [field]: value });
  };

  const handleResourceChange = (field: 'cpu' | 'memory', value: string) => {
    onUpdate({
      ...properties,
      resources: { ...properties.resources, [field]: value } as any,
    });
  };

  return (
    <div style={{
      width: '320px',
      backgroundColor: '#FFFFFF',
      borderLeft: '1px solid #E5E7EB',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '20px',
        borderBottom: '1px solid #E5E7EB',
        backgroundColor: `${color}08`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              fontSize: '28px',
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              backgroundColor: `${color}15`,
            }}>
              {icon}
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#6B7280', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.05em' }}>
                {nodeType}
              </div>
              <div style={{ fontSize: '16px', fontWeight: '700', color: '#111827' }}>
                Properties
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: '#F3F4F6',
              color: '#6B7280',
              fontSize: '18px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px',
        backgroundColor: '#FAFAFA',
      }}>
        {/* Common Fields */}
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle as any}>Name</label>
          <input
            type="text"
            value={properties.name || ''}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="component-name"
            style={inputStyle}
          />
        </div>

        {/* Frontend & Backend Fields */}
        {(nodeType === 'frontend' || nodeType === 'backend') && (
          <>
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle as any}>Container Image</label>
              <input
                type="text"
                value={properties.image || ''}
                onChange={(e) => handleChange('image', e.target.value)}
                placeholder="nginx:latest"
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle as any}>Replicas</label>
              <input
                type="number"
                value={properties.replicas || 1}
                onChange={(e) => handleChange('replicas', parseInt(e.target.value))}
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle as any}>Port</label>
              <input
                type="number"
                value={properties.port || 80}
                onChange={(e) => handleChange('port', parseInt(e.target.value))}
                style={inputStyle}
              />
            </div>

            <div style={{
              marginTop: '24px',
              marginBottom: '16px',
              paddingTop: '16px',
              borderTop: '1px solid #E5E7EB',
            }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>
                Resource Limits
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle as any}>CPU</label>
                <input
                  type="text"
                  value={properties.resources?.cpu || ''}
                  onChange={(e) => handleResourceChange('cpu', e.target.value)}
                  placeholder="500m"
                  style={inputStyle}
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle as any}>Memory</label>
                <input
                  type="text"
                  value={properties.resources?.memory || ''}
                  onChange={(e) => handleResourceChange('memory', e.target.value)}
                  placeholder="512Mi"
                  style={inputStyle}
                />
              </div>
            </div>
          </>
        )}

        {/* Database Fields */}
        {nodeType === 'database' && (
          <>
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle as any}>Database Type</label>
              <select
                value={properties.dbType}
                onChange={(e) => handleChange('dbType', e.target.value)}
                style={{
                  ...inputStyle,
                  cursor: 'pointer',
                }}
              >
                <option value="postgres">PostgreSQL</option>
                <option value="mysql">MySQL</option>
                <option value="redis">Redis</option>
                <option value="mongodb">MongoDB</option>
              </select>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle as any}>Storage Size</label>
              <input
                type="text"
                value={properties.storage || ''}
                onChange={(e) => handleChange('storage', e.target.value)}
                placeholder="10Gi"
                style={inputStyle}
              />
            </div>

            <div style={{
              marginTop: '24px',
              marginBottom: '16px',
              paddingTop: '16px',
              borderTop: '1px solid #E5E7EB',
            }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>
                Resource Limits
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle as any}>CPU</label>
                <input
                  type="text"
                  value={properties.resources?.cpu || ''}
                  onChange={(e) => handleResourceChange('cpu', e.target.value)}
                  placeholder="1000m"
                  style={inputStyle}
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle as any}>Memory</label>
                <input
                  type="text"
                  value={properties.resources?.memory || ''}
                  onChange={(e) => handleResourceChange('memory', e.target.value)}
                  placeholder="2Gi"
                  style={inputStyle}
                />
              </div>
            </div>
          </>
        )}

        {/* Ingress Fields */}
        {nodeType === 'ingress' && (
          <>
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle as any}>Domain</label>
              <input
                type="text"
                value={properties.domain || ''}
                onChange={(e) => handleChange('domain', e.target.value)}
                placeholder="example.com"
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle as any}>Path</label>
              <input
                type="text"
                value={properties.path || ''}
                onChange={(e) => handleChange('path', e.target.value)}
                placeholder="/"
                style={inputStyle}
              />
            </div>

            <div style={{
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <input
                type="checkbox"
                id="tlsEnabled"
                checked={properties.tlsEnabled || false}
                onChange={(e) => handleChange('tlsEnabled', e.target.checked)}
                style={{
                  width: '18px',
                  height: '18px',
                  cursor: 'pointer',
                }}
              />
              <label
                htmlFor="tlsEnabled"
                style={{
                  fontSize: '14px',
                  color: '#374151',
                  cursor: 'pointer',
                  fontWeight: '500',
                }}
              >
                Enable TLS/HTTPS
              </label>
            </div>
          </>
        )}

        {/* Config Fields */}
        {nodeType === 'config' && (
          <>
            <div style={{
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <input
                type="checkbox"
                id="isSecret"
                checked={properties.isSecret || false}
                onChange={(e) => handleChange('isSecret', e.target.checked)}
                style={{
                  width: '18px',
                  height: '18px',
                  cursor: 'pointer',
                }}
              />
              <label
                htmlFor="isSecret"
                style={{
                  fontSize: '14px',
                  color: '#374151',
                  cursor: 'pointer',
                  fontWeight: '500',
                }}
              >
                Use as Secret (encrypted)
              </label>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle as any}>Configuration Data (JSON)</label>
              <textarea
                value={JSON.stringify(properties.configData || {}, null, 2)}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    handleChange('configData', parsed);
                  } catch (err) {
                    // Invalid JSON, ignore
                  }
                }}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '13px',
                  fontFamily: 'monospace',
                  border: '2px solid #E5E7EB',
                  borderRadius: '6px',
                  backgroundColor: '#FFFFFF',
                  color: '#111827',
                  outline: 'none',
                  minHeight: '120px',
                  resize: 'vertical',
                }}
                placeholder='{\n  "KEY": "value"\n}'
              />
              <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '6px', margin: 0 }}>
                Enter valid JSON format
              </p>
            </div>
          </>
        )}
      </div>

      {/* Footer Tip */}
      <div style={{
        padding: '16px 20px',
        backgroundColor: '#EFF6FF',
        borderTop: '1px solid #BFDBFE',
      }}>
        <div style={{ display: 'flex', alignItems: 'start', gap: '8px' }}>
          <span style={{ fontSize: '16px' }}>💡</span>
          <p style={{ fontSize: '12px', color: '#1E40AF', margin: 0, lineHeight: '1.5' }}>
            Changes are saved automatically. Click outside or close to finish editing.
          </p>
        </div>
      </div>
    </div>
  );
}
