export type ComponentType = 'frontend' | 'backend' | 'database' | 'ingress' | 'config';

export interface ResourceRequirements {
  cpu: string;
  memory: string;
}

export interface ComponentProperties {
  name: string;
  type: ComponentType;
  // Frontend & Backend
  image?: string;
  replicas?: number;
  resources?: ResourceRequirements;
  port?: number;
  envVars?: Record<string, string>;
  // Database
  dbType?: 'postgres' | 'mysql' | 'redis' | 'mongodb';
  storage?: string;
  // Ingress
  domain?: string;
  path?: string;
  tlsEnabled?: boolean;
  // Config
  configData?: Record<string, string>;
  isSecret?: boolean;
}

export interface WorkflowNode {
  id: string;
  type: ComponentType;
  position: { x: number; y: number };
  data: {
    type: ComponentType;
    label: string;
    properties?: ComponentProperties;
  };
}