import { Node } from 'reactflow';
import { ComponentProperties } from '@/types/workflow';

export interface SecurityScore {
  overall: number;
  breakdown: {
    runAsNonRoot: number;
    readOnlyFilesystem: number;
    resourceLimits: number;
    secretsUsage: number;
    networkPolicies: number;
  };
  issues: string[];
}

export interface CostEstimate {
  monthlyTotal: number;
  breakdown: {
    compute: number;
    storage: number;
    network: number;
  };
  optimizations: Array<{
    description: string;
    potentialSavings: number;
  }>;
}

export interface PerformanceScore {
  overall: number;
  breakdown: {
    healthProbes: number;
    resourceConfiguration: number;
    highAvailability: number;
    caching: number;
  };
  recommendations: string[];
}

// Security Scoring based on CIS Kubernetes Benchmarks
export function calculateSecurityScore(nodes: Node[]): SecurityScore {
  let totalScore = 0;
  let maxScore = 0;
  const issues: string[] = [];
  
  const breakdown = {
    runAsNonRoot: 0,
    readOnlyFilesystem: 0,
    resourceLimits: 0,
    secretsUsage: 0,
    networkPolicies: 0,
  };

  // Check each component
  nodes.forEach((node) => {
    const props = node.data.properties as ComponentProperties;
    const label = node.data.label;
    
    if (node.data.type === 'frontend' || node.data.type === 'backend') {
      // Run as non-root (CIS 5.2.6)
      maxScore += 20;
      // We'd need to check securityContext in real implementation
      // For now, assume not configured
      issues.push(`${label}: Should run as non-root user (securityContext.runAsNonRoot: true)`);
      
      // Read-only filesystem (CIS 5.2.5)
      maxScore += 20;
      issues.push(`${label}: Should use read-only root filesystem`);
      
      // Resource limits (CIS 5.2.1)
      maxScore += 20;
      if (props?.resources?.cpu && props?.resources?.memory) {
        totalScore += 20;
        breakdown.resourceLimits += 20;
      } else {
        issues.push(`${label}: Missing resource limits - can cause resource exhaustion`);
      }
    }
    
    if (node.data.type === 'config') {
      // Secrets usage (CIS 5.4.1)
      maxScore += 20;
      if (props?.isSecret) {
        totalScore += 20;
        breakdown.secretsUsage += 20;
      } else {
        issues.push(`${label}: Should use Secret instead of ConfigMap for sensitive data`);
      }
    }
    
    // Network policies (CIS 5.3.2)
    if (node.data.type === 'frontend' || node.data.type === 'backend' || node.data.type === 'database') {
      maxScore += 20;
      // Assume not configured for now
      issues.push(`${label}: Should define network policies to restrict traffic`);
    }
  });

  const overall = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  return {
    overall,
    breakdown,
    issues,
  };
}

// Cost Estimation
export function calculateCostEstimate(nodes: Node[]): CostEstimate {
  let computeCost = 0;
  let storageCost = 0;
  const networkCost = 0; // Simplified - would need traffic data
  
  const optimizations: Array<{ description: string; potentialSavings: number }> = [];

  nodes.forEach((node) => {
    const props = node.data.properties as ComponentProperties;
    const label = node.data.label;
    
    if (node.data.type === 'frontend' || node.data.type === 'backend') {
      const replicas = props?.replicas || 1;
      
      // Parse CPU (e.g., "500m" = 0.5 cores, "2" = 2 cores)
      const cpuStr = props?.resources?.cpu || '500m';
      const cpu = cpuStr.includes('m') 
        ? parseFloat(cpuStr.replace('m', '')) / 1000 
        : parseFloat(cpuStr);
      
      // Parse Memory (e.g., "512Mi" = 0.5 GB, "2Gi" = 2 GB)
      const memStr = props?.resources?.memory || '512Mi';
      const memory = memStr.includes('Gi')
        ? parseFloat(memStr.replace('Gi', ''))
        : parseFloat(memStr.replace('Mi', '')) / 1024;
      
      // AWS pricing estimates (approximate)
      // t3.medium: $0.0416/hour = ~$30/month, 2 vCPU, 4GB RAM
      // Cost per vCPU per month: ~$15
      // Cost per GB RAM per month: ~$7.5
      const cpuCost = cpu * 15 * replicas;
      const memCost = memory * 7.5 * replicas;
      
      computeCost += cpuCost + memCost;
      
      // Check for over-provisioning
      if (!props?.image) {
        optimizations.push({
          description: `${label}: Configure properly to estimate accurate costs`,
          potentialSavings: 0,
        });
      }
      
      // Check if replicas could use HPA
      if (replicas > 1) {
        optimizations.push({
          description: `${label}: Use Horizontal Pod Autoscaler to scale based on demand`,
          potentialSavings: Math.round(cpuCost * 0.3), // Estimate 30% savings
        });
      }
    }
    
    if (node.data.type === 'database') {
      const storageStr = props?.storage || '10Gi';
      const storage = storageStr.includes('Gi')
        ? parseFloat(storageStr.replace('Gi', ''))
        : parseFloat(storageStr.replace('Mi', '')) / 1024;
      
      // EBS storage: ~$0.10/GB/month
      storageCost += storage * 0.10;
      
      // Database compute
      const cpuStr = props?.resources?.cpu || '1000m';
      const cpu = cpuStr.includes('m') 
        ? parseFloat(cpuStr.replace('m', '')) / 1000 
        : parseFloat(cpuStr);
      
      const memStr = props?.resources?.memory || '2Gi';
      const memory = memStr.includes('Gi')
        ? parseFloat(memStr.replace('Gi', ''))
        : parseFloat(memStr.replace('Mi', '')) / 1024;
      
      computeCost += cpu * 15 + memory * 7.5;
    }
  });

  const monthlyTotal = Math.round(computeCost + storageCost + networkCost);

  return {
    monthlyTotal,
    breakdown: {
      compute: Math.round(computeCost),
      storage: Math.round(storageCost),
      network: networkCost,
    },
    optimizations,
  };
}

// Performance Scoring
export function calculatePerformanceScore(nodes: Node[]): PerformanceScore {
  let totalScore = 0;
  let maxScore = 0;
  const recommendations: string[] = [];
  
  const breakdown = {
    healthProbes: 0,
    resourceConfiguration: 0,
    highAvailability: 0,
    caching: 0,
  };

  nodes.forEach((node) => {
    const props = node.data.properties as ComponentProperties;
    const label = node.data.label;
    
    if (node.data.type === 'frontend' || node.data.type === 'backend') {
      // Health probes
      maxScore += 25;
      // Assume not configured (would need to check actual pod spec)
      recommendations.push(`${label}: Add liveness and readiness probes for automatic recovery`);
      
      // Resource configuration
      maxScore += 25;
      if (props?.resources?.cpu && props?.resources?.memory) {
        totalScore += 25;
        breakdown.resourceConfiguration += 25;
      } else {
        recommendations.push(`${label}: Configure resource requests and limits for QoS`);
      }
      
      // High availability
      maxScore += 25;
      if ((props?.replicas || 0) >= 2) {
        totalScore += 25;
        breakdown.highAvailability += 25;
      } else {
        recommendations.push(`${label}: Use at least 2 replicas for high availability`);
      }
    }
    
    if (node.data.type === 'database') {
      // Caching
      maxScore += 25;
      if (props?.dbType === 'redis') {
        totalScore += 25;
        breakdown.caching += 25;
      } else {
        recommendations.push(`${label}: Consider adding Redis for caching to improve performance`);
      }
    }
  });

  const overall = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  return {
    overall,
    breakdown,
    recommendations,
  };
}