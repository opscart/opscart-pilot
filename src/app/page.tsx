'use client';

import Canvas from '@/components/Canvas';
import Sidebar from '@/components/Sidebar';

export default function Home() {
  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      <Sidebar />
      
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '2px solid #E5E7EB',
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              backgroundColor: '#3B82F6',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              color: '#FFFFFF',
            }}>
              ⚙️
            </div>
            <div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#111827' }}>
                OpsCart Pilot
              </div>
              <div style={{ fontSize: '13px', color: '#6B7280' }}>
                AI-Powered Kubernetes Workflow Designer
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <a href="https://opscart.com" target="_blank" rel="noopener noreferrer" style={{ fontSize: '13px', color: '#6B7280', textDecoration: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: '500' }}>
              Documentation
            </a>
            <a href="https://opscart.com" target="_blank" rel="noopener noreferrer" style={{ fontSize: '13px', color: '#FFFFFF', backgroundColor: '#3B82F6', textDecoration: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: '600' }}>
              Visit OpsCart.com
            </a>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <Canvas />
        </div>
      </div>
    </div>
  );
}