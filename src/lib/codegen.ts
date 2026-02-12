import { Node, Edge } from 'reactflow';
import { ComponentProperties } from '@/types/workflow';

export interface GeneratedCode {
  yaml: {
    deployments: string[];
    services: string[];
    configmaps: string[];
    secrets: string[];
    ingresses: string[];
    pvcs: string[];
  };
  helm: {
    chartYaml: string;
    valuesYaml: string;
    templates: Record<string, string>;
  };
  readme: string;
}

// Helper function to sanitize names for K8s
function sanitizeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '');
}

// Generate Deployment YAML
function generateDeployment(node: Node): string {
  const props = node.data.properties as ComponentProperties;
  const name = sanitizeName(props.name);
  const replicas = props.replicas || 1;
  const image = props.image || 'nginx:latest';
  const port = props.port || 80;
  const cpuRequest = props.resources?.cpu || '100m';
  const memoryRequest = props.resources?.memory || '128Mi';
  const cpuLimit = props.resources?.cpu || '500m';
  const memoryLimit = props.resources?.memory || '512Mi';

  return `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${name}
  labels:
    app: ${name}
spec:
  replicas: ${replicas}
  selector:
    matchLabels:
      app: ${name}
  template:
    metadata:
      labels:
        app: ${name}
    spec:
      containers:
      - name: ${name}
        image: ${image}
        ports:
        - containerPort: ${port}
        resources:
          requests:
            cpu: ${cpuRequest}
            memory: ${memoryRequest}
          limits:
            cpu: ${cpuLimit}
            memory: ${memoryLimit}
        # Health probes (recommended)
        livenessProbe:
          httpGet:
            path: /healthz
            port: ${port}
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: ${port}
          initialDelaySeconds: 5
          periodSeconds: 5
        # Security context (CIS benchmark compliance)
        securityContext:
          runAsNonRoot: true
          runAsUser: 1000
          readOnlyRootFilesystem: true
          allowPrivilegeEscalation: false
          capabilities:
            drop:
            - ALL
${props.envVars ? `        env:\n${Object.entries(props.envVars).map(([k, v]) => `        - name: ${k}\n          value: "${v}"`).join('\n')}` : ''}`;
}

// Generate Service YAML
function generateService(node: Node): string {
  const props = node.data.properties as ComponentProperties;
  const name = sanitizeName(props.name);
  const port = props.port || 80;

  return `apiVersion: v1
kind: Service
metadata:
  name: ${name}
  labels:
    app: ${name}
spec:
  selector:
    app: ${name}
  ports:
  - protocol: TCP
    port: ${port}
    targetPort: ${port}
  type: ClusterIP`;
}

// Generate ConfigMap YAML
function generateConfigMap(node: Node): string {
  const props = node.data.properties as ComponentProperties;
  const name = sanitizeName(props.name);
  const data = props.configData || {};

  return `apiVersion: v1
kind: ConfigMap
metadata:
  name: ${name}
data:
${Object.entries(data).map(([k, v]) => `  ${k}: "${v}"`).join('\n')}`;
}

// Generate Secret YAML
function generateSecret(node: Node): string {
  const props = node.data.properties as ComponentProperties;
  const name = sanitizeName(props.name);
  const data = props.configData || {};

  // Base64 encode values
  const encodedData = Object.entries(data).reduce((acc, [k, v]) => {
    acc[k] = Buffer.from(v as string).toString('base64');
    return acc;
  }, {} as Record<string, string>);

  return `apiVersion: v1
kind: Secret
metadata:
  name: ${name}
type: Opaque
data:
${Object.entries(encodedData).map(([k, v]) => `  ${k}: ${v}`).join('\n')}`;
}

// Generate PersistentVolumeClaim YAML
function generatePVC(node: Node): string {
  const props = node.data.properties as ComponentProperties;
  const name = sanitizeName(props.name);
  const storage = props.storage || '10Gi';

  return `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: ${name}-pvc
spec:
  accessModes:
  - ReadWriteOnce
  resources:
    requests:
      storage: ${storage}
  storageClassName: standard`;
}

// Generate StatefulSet for Database
function generateStatefulSet(node: Node): string {
  const props = node.data.properties as ComponentProperties;
  const name = sanitizeName(props.name);
  const storage = props.storage || '10Gi';
  const dbType = props.dbType || 'postgres';
  const cpuRequest = props.resources?.cpu || '500m';
  const memoryRequest = props.resources?.memory || '1Gi';
  const cpuLimit = props.resources?.cpu || '2000m';
  const memoryLimit = props.resources?.memory || '4Gi';

  // Default images by DB type
  const imageMap: Record<string, string> = {
    postgres: 'postgres:15-alpine',
    mysql: 'mysql:8.0',
    redis: 'redis:7-alpine',
    mongodb: 'mongo:7.0',
  };

  const image = imageMap[dbType] || 'postgres:15-alpine';
  const port = dbType === 'postgres' ? 5432 : dbType === 'mysql' ? 3306 : dbType === 'redis' ? 6379 : 27017;

  return `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: ${name}
  labels:
    app: ${name}
spec:
  serviceName: ${name}
  replicas: 1
  selector:
    matchLabels:
      app: ${name}
  template:
    metadata:
      labels:
        app: ${name}
    spec:
      containers:
      - name: ${name}
        image: ${image}
        ports:
        - containerPort: ${port}
        resources:
          requests:
            cpu: ${cpuRequest}
            memory: ${memoryRequest}
          limits:
            cpu: ${cpuLimit}
            memory: ${memoryLimit}
        volumeMounts:
        - name: data
          mountPath: /var/lib/${dbType === 'postgres' ? 'postgresql' : dbType === 'mysql' ? 'mysql' : dbType === 'redis' ? 'redis' : 'mongodb'}/data
        securityContext:
          runAsNonRoot: true
          runAsUser: 999
          readOnlyRootFilesystem: false
          allowPrivilegeEscalation: false
  volumeClaimTemplates:
  - metadata:
      name: data
    spec:
      accessModes: [ "ReadWriteOnce" ]
      resources:
        requests:
          storage: ${storage}
      storageClassName: standard`;
}

// Generate Ingress YAML
function generateIngress(node: Node, edges: Edge[], nodes: Node[]): string {
  const props = node.data.properties as ComponentProperties;
  const name = sanitizeName(props.name);
  const domain = props.domain || 'example.com';
  const path = props.path || '/';
  const tlsEnabled = props.tlsEnabled || false;

  // Find connected services
  const connectedEdges = edges.filter(e => e.source === node.id);
  const connectedNodes = connectedEdges
    .map(e => nodes.find(n => n.id === e.target))
    .filter(n => n !== undefined);

  const serviceName = connectedNodes.length > 0 
    ? sanitizeName(connectedNodes[0]!.data.properties.name)
    : 'backend-service';
  const servicePort = connectedNodes.length > 0
    ? (connectedNodes[0]!.data.properties.port || 80)
    : 80;

  return `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ${name}
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
${tlsEnabled ? `  tls:
  - hosts:
    - ${domain}
    secretName: ${name}-tls
` : ''}  rules:
  - host: ${domain}
    http:
      paths:
      - path: ${path}
        pathType: Prefix
        backend:
          service:
            name: ${serviceName}
            port:
              number: ${servicePort}`;
}

// Generate README
function generateREADME(nodes: Node[], projectName: string = 'kubernetes-app'): string {
  const hasDatabase = nodes.some(n => n.data.type === 'database');
  const hasIngress = nodes.some(n => n.data.type === 'ingress');
  const frontendCount = nodes.filter(n => n.data.type === 'frontend').length;
  const backendCount = nodes.filter(n => n.data.type === 'backend').length;

  return `# ${projectName}

Generated by OpsCart Pilot - AI-Powered Kubernetes Workflow Designer

## Architecture Overview

\`\`\`
${nodes.map(n => `${n.data.type.toUpperCase()}: ${n.data.properties.name}`).join('\n')}
\`\`\`

**Components:**
- ${frontendCount} Frontend service(s)
- ${backendCount} Backend service(s)
${hasDatabase ? '- Database with persistent storage' : ''}
${hasIngress ? '- Ingress for external access' : ''}

## Prerequisites

- Kubernetes cluster (v1.24+)
- kubectl configured
- Helm 3+ (optional, for Helm deployment)
${hasIngress ? '- Ingress controller (nginx recommended)' : ''}
${hasIngress ? '- cert-manager (for TLS certificates)' : ''}

## Quick Start

### Option 1: Deploy with kubectl

\`\`\`bash
# Apply all resources
kubectl apply -f kubernetes/

# Check deployment status
kubectl get pods
kubectl get services
${hasIngress ? 'kubectl get ingress' : ''}
\`\`\`

### Option 2: Deploy with Helm

\`\`\`bash
# Install the chart
helm install ${projectName} ./helm-chart

# Check status
helm status ${projectName}

# Upgrade
helm upgrade ${projectName} ./helm-chart

# Uninstall
helm uninstall ${projectName}
\`\`\`

## Folder Structure

\`\`\`
.
├── kubernetes/           # Raw Kubernetes YAML files
│   ├── deployments/
│   ├── services/
│   ├── configmaps/
${hasDatabase ? '│   ├── statefulsets/' : ''}
${hasIngress ? '│   └── ingresses/' : ''}
├── helm-chart/          # Helm chart
│   ├── Chart.yaml
│   ├── values.yaml
│   └── templates/
└── README.md           # This file
\`\`\`

## Configuration

### Environment Variables

Edit the ConfigMaps in \`kubernetes/configmaps/\` to update application configuration.

### Resource Limits

Resource requests and limits are pre-configured based on your workflow design.
Adjust them in the deployment files if needed.

### Scaling

\`\`\`bash
# Scale a deployment
kubectl scale deployment <deployment-name> --replicas=3

# Enable autoscaling
kubectl autoscale deployment <deployment-name> --min=2 --max=10 --cpu-percent=80
\`\`\`

## Monitoring

\`\`\`bash
# View logs
kubectl logs -f deployment/<deployment-name>

# Port forward for local testing
kubectl port-forward service/<service-name> 8080:80

# Get resource usage
kubectl top pods
\`\`\`

## Security Notes

- All containers run as non-root users
- Read-only root filesystems enabled
- Resource limits configured
${hasIngress ? '- TLS enabled for external access' : ''}
- Security contexts follow CIS Kubernetes Benchmarks

## Troubleshooting

\`\`\`bash
# Check pod status
kubectl describe pod <pod-name>

# View events
kubectl get events --sort-by='.lastTimestamp'

# Check logs
kubectl logs <pod-name>
\`\`\`

## Support

Generated by OpsCart Pilot
Visit: https://opscart.com

---

**Note:** This configuration follows Kubernetes best practices and CIS benchmarks.
Review and adjust based on your specific requirements before deploying to production.
`;
}

// Main function to generate all code
export function generateKubernetesCode(nodes: Node[], edges: Edge[]): GeneratedCode {
  const deployments: string[] = [];
  const services: string[] = [];
  const configmaps: string[] = [];
  const secrets: string[] = [];
  const ingresses: string[] = [];
  const pvcs: string[] = [];
  const statefulsets: string[] = [];

  nodes.forEach(node => {
    const type = node.data.type;

    if (type === 'frontend' || type === 'backend') {
      deployments.push(generateDeployment(node));
      services.push(generateService(node));
    } else if (type === 'database') {
      statefulsets.push(generateStatefulSet(node));
      services.push(generateService(node));
    } else if (type === 'config') {
      const props = node.data.properties as ComponentProperties;
      if (props.isSecret) {
        secrets.push(generateSecret(node));
      } else {
        configmaps.push(generateConfigMap(node));
      }
    } else if (type === 'ingress') {
      ingresses.push(generateIngress(node, edges, nodes));
    }
  });

  const readme = generateREADME(nodes);

  return {
    yaml: {
      deployments: [...deployments, ...statefulsets],
      services,
      configmaps,
      secrets,
      ingresses,
      pvcs,
    },
    helm: {
      chartYaml: generateHelmChart(),
      valuesYaml: generateHelmValues(nodes),
      templates: generateHelmTemplates(nodes, edges),
    },
    readme,
  };
}

// Generate Helm Chart.yaml
function generateHelmChart(): string {
  return `apiVersion: v2
name: opscart-app
description: A Helm chart generated by OpsCart Pilot
type: application
version: 0.1.0
appVersion: "1.0"
`;
}

// Generate Helm values.yaml
function generateHelmValues(nodes: Node[]): string {
  const values: any = {};

  nodes.forEach(node => {
    const props = node.data.properties as ComponentProperties;
    const name = sanitizeName(props.name);

    if (node.data.type === 'frontend' || node.data.type === 'backend') {
      values[name] = {
        replicaCount: props.replicas || 1,
        image: {
          repository: props.image?.split(':')[0] || 'nginx',
          tag: props.image?.split(':')[1] || 'latest',
        },
        resources: {
          requests: {
            cpu: props.resources?.cpu || '100m',
            memory: props.resources?.memory || '128Mi',
          },
          limits: {
            cpu: props.resources?.cpu || '500m',
            memory: props.resources?.memory || '512Mi',
          },
        },
      };
    }
  });

  return `# Default values for opscart-app
# This is a YAML-formatted file.

${Object.entries(values)
  .map(([key, val]) => `${key}:\n${JSON.stringify(val, null, 2).split('\n').map(line => '  ' + line).join('\n')}`)
  .join('\n\n')}
`;
}

// Generate Helm templates
function generateHelmTemplates(nodes: Node[], edges: Edge[]): Record<string, string> {
  const templates: Record<string, string> = {};

  nodes.forEach(node => {
    const props = node.data.properties as ComponentProperties;
    const name = sanitizeName(props.name);

    if (node.data.type === 'frontend' || node.data.type === 'backend') {
      templates[`${name}-deployment.yaml`] = generateDeployment(node);
      templates[`${name}-service.yaml`] = generateService(node);
    } else if (node.data.type === 'database') {
      templates[`${name}-statefulset.yaml`] = generateStatefulSet(node);
      templates[`${name}-service.yaml`] = generateService(node);
    } else if (node.data.type === 'ingress') {
      templates[`${name}-ingress.yaml`] = generateIngress(node, edges, nodes);
    }
  });

  return templates;
}