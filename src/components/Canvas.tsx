'use client';

import { useCallback, useState } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  BackgroundVariant,
  ReactFlowInstance,
  NodeMouseHandler,
} from 'reactflow';
import 'reactflow/dist/style.css';

import ComponentNode from './ComponentNode';
import PropertiesPanel from './PropertiesPanel';
import ValidationPanel from './ValidationPanel';
import AIAnalysisPanel from './AIAnalysisPanel';
import CodePreview from './CodePreview';
import Toolbar from './Toolbar';
import { ComponentType, ComponentProperties } from '@/types/workflow';
import { validateWorkflow, isValidConnection, ValidationIssue } from '@/lib/validation';
import { analyzeWorkflow, AIAnalysis } from '@/lib/ai';
import { generateKubernetesCode, GeneratedCode } from '@/lib/codegen';
import { downloadCodeAsZip } from '@/lib/download';

const nodeTypes = {
  component: ComponentNode,
};

let nodeId = 0;
const getNodeId = () => `node_${nodeId++}`;

export default function Canvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[] | null>(null);
  const [aiAnalysis, setAIAnalysis] = useState<AIAnalysis | null>(null);
  const [aiLoading, setAILoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<GeneratedCode | null>(null);

  const onConnect = useCallback(
    (params: Connection) => {
      const sourceNode = nodes.find((n) => n.id === params.source);
      const targetNode = nodes.find((n) => n.id === params.target);

      if (sourceNode && targetNode) {
        const sourceType = sourceNode.data.type as ComponentType;
        const targetType = targetNode.data.type as ComponentType;

        if (!isValidConnection(sourceType, targetType)) {
          alert(`Invalid connection: ${sourceType} cannot connect to ${targetType}`);
          return;
        }
      }

      setEdges((eds) => addEdge(params, eds));
    },
    [nodes, setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow') as ComponentType;

      if (!type || !reactFlowInstance) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const defaultProperties: ComponentProperties = {
        name: `${type}-${nodeId + 1}`,
        type: type,
        ...(type === 'frontend' || type === 'backend' ? {
          image: '',
          replicas: 1,
          port: 80,
          resources: { cpu: '500m', memory: '512Mi' },
        } : {}),
        ...(type === 'database' ? {
          dbType: 'postgres' as const,
          storage: '10Gi',
          resources: { cpu: '1000m', memory: '2Gi' },
        } : {}),
        ...(type === 'ingress' ? {
          domain: '',
          path: '/',
          tlsEnabled: false,
        } : {}),
        ...(type === 'config' ? {
          isSecret: false,
          configData: {},
        } : {}),
      };

      const newNode: Node = {
        id: getNodeId(),
        type: 'component',
        position,
        data: { 
          type,
          label: `${type}-${nodeId}`,
          properties: defaultProperties,
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const onInit = (instance: ReactFlowInstance) => {
    setReactFlowInstance(instance);
  };

  const onNodeClick: NodeMouseHandler = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const handlePropertiesUpdate = useCallback((properties: ComponentProperties) => {
    if (!selectedNode) return;

    setNodes((nds) =>
      nds.map((node) =>
        node.id === selectedNode.id
          ? {
              ...node,
              data: {
                ...node.data,
                label: properties.name,
                properties,
              },
            }
          : node
      )
    );

    setSelectedNode((prev) =>
      prev
        ? {
            ...prev,
            data: {
              ...prev.data,
              label: properties.name,
              properties,
            },
          }
        : null
    );
  }, [selectedNode, setNodes]);

  const handlePropertiesClose = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const handleValidate = useCallback(() => {
    const issues = validateWorkflow(nodes, edges);
    setValidationIssues(issues);
  }, [nodes, edges]);

  const handleAIAnalyze = useCallback(async () => {
    setAILoading(true);
    setAIAnalysis(null);

    try {
      const analysis = await analyzeWorkflow(nodes, edges);
      setAIAnalysis(analysis);
    } catch (error) {
      console.error('AI analysis failed:', error);
      setAIAnalysis({
        summary: 'Analysis failed',
        securityIssues: ['Error: Check your OpenAI API key and make sure you have API credits'],
        costOptimizations: [],
        performanceSuggestions: [],
        bestPractices: [],
      });
    } finally {
      setAILoading(false);
    }
  }, [nodes, edges]);

  const handleGenerateCode = useCallback(() => {
    if (nodes.length === 0) {
      alert('Please add some components to your workflow first!');
      return;
    }

    const code = generateKubernetesCode(nodes, edges);
    setGeneratedCode(code);
  }, [nodes, edges]);

  const handleDownloadCode = useCallback(async () => {
    if (!generatedCode) return;

    try {
      await downloadCodeAsZip(generatedCode, 'opscart-kubernetes-app');
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download code. Please try again.');
    }
  }, [generatedCode]);

  const handleExport = useCallback(() => {
    const workflow = {
      version: '1.0',
      created: new Date().toISOString(),
      nodes: nodes.map((node) => ({
        id: node.id,
        type: node.data.type,
        position: node.position,
        properties: node.data.properties,
      })),
      edges: edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
      })),
    };

    const blob = new Blob([JSON.stringify(workflow, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workflow-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [nodes, edges]);

  const handleClear = useCallback(() => {
    if (confirm('Are you sure you want to clear the entire workflow?')) {
      setNodes([]);
      setEdges([]);
      setSelectedNode(null);
      nodeId = 0;
    }
  }, [setNodes, setEdges]);

  const handleSave = useCallback(() => {
    const workflow = {
      version: '1.0',
      savedAt: new Date().toISOString(),
      nodes: nodes.map((node) => ({
        id: node.id,
        type: node.data.type,
        position: node.position,
        data: node.data,
      })),
      edges: edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
      })),
    };

    try {
      localStorage.setItem('opscart-workflow', JSON.stringify(workflow));
      alert('✅ Workflow saved successfully!');
    } catch (error) {
      console.error('Save failed:', error);
      alert('❌ Failed to save workflow');
    }
  }, [nodes, edges]);

  const handleLoad = useCallback(() => {
    try {
      const saved = localStorage.getItem('opscart-workflow');
      if (!saved) {
        alert('No saved workflow found');
        return;
      }

      if (!confirm('Load saved workflow? This will replace your current work.')) {
        return;
      }

      const workflow = JSON.parse(saved);
      
      setNodes(workflow.nodes || []);
      setEdges(workflow.edges || []);
      
      if (workflow.nodes && workflow.nodes.length > 0) {
        const maxId = Math.max(...workflow.nodes.map((n: any) => {
          const match = n.id.match(/node_(\d+)/);
          return match ? parseInt(match[1]) : 0;
        }));
        nodeId = maxId + 1;
      }

      alert('✅ Workflow loaded successfully!');
    } catch (error) {
      console.error('Load failed:', error);
      alert('❌ Failed to load workflow');
    }
  }, [setNodes, setEdges]);

  const EmptyState = () => (
    <div style={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      textAlign: 'center',
      zIndex: 1,
      pointerEvents: 'none',
      maxWidth: '500px',
      padding: '40px',
    }}>
      <div style={{ fontSize: '72px', marginBottom: '20px' }}>🚀</div>
      <h2 style={{ 
        fontSize: '28px', 
        fontWeight: '700', 
        color: '#F9FAFB',
        marginBottom: '12px',
        margin: 0,
      }}>
        Welcome to OpsCart Pilot!
      </h2>
      <p style={{ 
        fontSize: '16px', 
        color: '#9CA3AF',
        marginBottom: '32px',
        lineHeight: '1.6',
      }}>
        Design your Kubernetes architecture visually, get AI-powered insights, and generate production-ready code
      </p>
      <div style={{
        display: 'inline-flex',
        flexDirection: 'column',
        gap: '12px',
        backgroundColor: '#1F2937',
        padding: '24px 32px',
        borderRadius: '12px',
        border: '1px solid #374151',
        textAlign: 'left',
      }}>
        <div style={{ fontSize: '14px', color: '#E5E7EB', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>👉</span>
          <span><strong>Drag components</strong> from the sidebar</span>
        </div>
        <div style={{ fontSize: '14px', color: '#E5E7EB', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>🔗</span>
          <span><strong>Connect them</strong> to define data flow</span>
        </div>
        <div style={{ fontSize: '14px', color: '#E5E7EB', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>🤖</span>
          <span><strong>Get AI analysis</strong> with security scores</span>
        </div>
        <div style={{ fontSize: '14px', color: '#E5E7EB', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>⚙️</span>
          <span><strong>Generate K8s code</strong> ready to deploy</span>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
      <Toolbar
        onValidate={handleValidate}
        onAIAnalyze={handleAIAnalyze}
        onGenerateCode={handleGenerateCode}
        onExport={handleExport}
        onSave={handleSave}
        onLoad={handleLoad}
        onClear={handleClear}
      />
      
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <div style={{ flex: 1, minWidth: 0, minHeight: 0, backgroundColor: '#030712' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={onInit}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
          >
            <Controls />
            <Background 
              variant={BackgroundVariant.Dots} 
              gap={16} 
              size={1}
              color="#374151"
            />
            {nodes.length === 0 && <EmptyState />}
          </ReactFlow>
        </div>
        
        <PropertiesPanel
          nodeId={selectedNode?.id || null}
          nodeType={selectedNode?.data?.type || null}
          properties={selectedNode?.data?.properties || null}
          onUpdate={handlePropertiesUpdate}
          onClose={handlePropertiesClose}
        />
      </div>

      {validationIssues && (
        <ValidationPanel
          issues={validationIssues}
          onClose={() => setValidationIssues(null)}
        />
      )}

      {(aiAnalysis || aiLoading) && (
        <AIAnalysisPanel
          analysis={aiAnalysis}
          loading={aiLoading}
          onClose={() => setAIAnalysis(null)}
        />
      )}

      {generatedCode && (
        <CodePreview
          code={generatedCode}
          onClose={() => setGeneratedCode(null)}
          onDownload={handleDownloadCode}
        />
      )}
    </div>
  );
}