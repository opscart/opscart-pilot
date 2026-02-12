import { ComponentType } from '@/types/workflow';
import { Node, Edge } from 'reactflow';

// Define which components can connect to which
export const connectionRules: Record<ComponentType, ComponentType[]> = {
  frontend: ['backend', 'config'],
  backend: ['database', 'config'],
  database: ['config'],
  ingress: ['frontend', 'backend'],
  config: [], // Config can't initiate connections
};

export function isValidConnection(
  sourceType: ComponentType,
  targetType: ComponentType
): boolean {
  return connectionRules[sourceType]?.includes(targetType) || false;
}

export interface ValidationIssue {
  severity: 'error' | 'warning';
  message: string;
  componentId?: string;
}

export function validateWorkflow(
  nodes: Node[],
  edges: Edge[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // Check if workflow is empty
  if (nodes.length === 0) {
    issues.push({
      severity: 'warning',
      message: 'Workflow is empty. Add components to get started.',
    });
    return issues;
  }

  // Check each node for configuration
  nodes.forEach((node) => {
    const { type, properties } = node.data;
    const label = node.data.label || node.id;

    if (!properties) {
      issues.push({
        severity: 'error',
        message: `Component "${label}" has no properties configured.`,
        componentId: node.id,
      });
      return;
    }

    // Type-specific validation
    if (type === 'frontend' || type === 'backend') {
      if (!properties.image) {
        issues.push({
          severity: 'error',
          message: `${type} "${label}" is missing container image.`,
          componentId: node.id,
        });
      }
      if (!properties.resources?.cpu || !properties.resources?.memory) {
        issues.push({
          severity: 'warning',
          message: `${type} "${label}" is missing resource limits.`,
          componentId: node.id,
        });
      }
    }

    if (type === 'database') {
      if (!properties.storage) {
        issues.push({
          severity: 'error',
          message: `Database "${label}" is missing storage configuration.`,
          componentId: node.id,
        });
      }
    }

    if (type === 'ingress') {
      if (!properties.domain) {
        issues.push({
          severity: 'warning',
          message: `Ingress "${label}" is missing domain configuration.`,
          componentId: node.id,
        });
      }
    }
  });

  // Check for orphaned components (no connections)
  if (nodes.length > 1 && edges.length === 0) {
    issues.push({
      severity: 'warning',
      message: 'No connections between components. Connect them to define data flow.',
    });
  }

  // Check for invalid connections
  edges.forEach((edge) => {
    const sourceNode = nodes.find((n) => n.id === edge.source);
    const targetNode = nodes.find((n) => n.id === edge.target);

    if (sourceNode && targetNode) {
      const sourceType = sourceNode.data.type;
      const targetType = targetNode.data.type;

      if (!isValidConnection(sourceType, targetType)) {
        issues.push({
          severity: 'error',
          message: `Invalid connection: ${sourceType} cannot connect to ${targetType}.`,
        });
      }
    }
  });

  return issues;
}