import OpenAI from 'openai';
import { Node, Edge } from 'reactflow';
import { 
  calculateSecurityScore, 
  calculateCostEstimate, 
  calculatePerformanceScore,
  SecurityScore,
  CostEstimate,
  PerformanceScore,
} from './scoring';

const openai = new OpenAI({
  apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
});

// Updated interface with scores
export interface AIAnalysis {
  summary: string;
  securityIssues: string[];
  costOptimizations: string[];
  performanceSuggestions: string[];
  bestPractices: string[];
  // NEW: Numerical scores
  securityScore?: SecurityScore;
  costEstimate?: CostEstimate;
  performanceScore?: PerformanceScore;
}

// Simple in-memory knowledge base (no vector DB needed)
const k8sKnowledge = `
Kubernetes Security Best Practices:
- Run containers as non-root users
- Set read-only root filesystem
- Always define resource limits (CPU and memory)
- Use network policies to restrict traffic
- Store sensitive data in Secrets, not ConfigMaps
- Enable pod security standards
- Use liveness and readiness probes

Resource Management:
- Set both requests and limits
- Requests = guaranteed resources
- Limits = maximum allowed
- CPU is compressible, memory is not
- Missing limits can cause node instability

Cost Optimization:
- Right-size resource requests to actual usage
- Use horizontal pod autoscaling (HPA)
- Consider spot/preemptible instances for non-critical workloads
- Remove unused PersistentVolumeClaims
- Use smaller container images

Performance:
- Add health probes (liveness, readiness, startup)
- Use proper anti-affinity rules for high availability
- Consider using a CDN for static content
- Implement caching strategies
`;

export async function analyzeWorkflow(
  nodes: Node[],
  edges: Edge[]
): Promise<AIAnalysis> {
  // Calculate scores first
  const securityScore = calculateSecurityScore(nodes);
  const costEstimate = calculateCostEstimate(nodes);
  const performanceScore = calculatePerformanceScore(nodes);

  const workflowSummary = {
    componentCount: nodes.length,
    components: nodes.map((n) => ({
      type: n.data.type,
      name: n.data.label,
      properties: n.data.properties,
    })),
    connectionCount: edges.length,
    connections: edges.map((e) => ({
      from: nodes.find((n) => n.id === e.source)?.data.type,
      to: nodes.find((n) => n.id === e.target)?.data.type,
    })),
    // Include calculated scores in prompt
    calculatedScores: {
      securityScore: securityScore.overall,
      estimatedMonthlyCost: costEstimate.monthlyTotal,
      performanceScore: performanceScore.overall,
    },
  };

  const prompt = `You are a Kubernetes expert analyzing a workflow design.

Workflow Details:
${JSON.stringify(workflowSummary, null, 2)}

Pre-calculated Scores:
- Security Score: ${securityScore.overall}/100
- Estimated Monthly Cost: $${costEstimate.monthlyTotal}
- Performance Score: ${performanceScore.overall}/100

Kubernetes Best Practices Context:
${k8sKnowledge}

Analyze this workflow and provide specific, actionable feedback. Reference the calculated scores and provide context for why they are what they are.

Respond ONLY with valid JSON in this exact format:

{
  "summary": "Brief 2-sentence overview acknowledging the scores",
  "securityIssues": ["Specific security issue 1", "Specific security issue 2"],
  "costOptimizations": ["Specific cost optimization 1", "Specific cost optimization 2"],
  "performanceSuggestions": ["Specific performance suggestion 1", "Specific performance suggestion 2"],
  "bestPractices": ["Specific best practice 1", "Specific best practice 2"]
}

Include at least 2-3 items in each category.`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a Kubernetes expert. Always respond with valid JSON only.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    const response = completion.choices[0].message.content || '{}';
    const cleanedResponse = response
      .replace(/```json\n/g, '')
      .replace(/```\n/g, '')
      .replace(/```/g, '')
      .trim();
    
    const analysis = JSON.parse(cleanedResponse);

    // Add calculated scores to analysis
    return {
      ...analysis,
      securityScore,
      costEstimate,
      performanceScore,
    };
  } catch (error) {
    console.error('AI analysis error:', error);
    return {
      summary: 'Analysis unavailable',
      securityIssues: ['Unable to analyze - API error'],
      costOptimizations: [],
      performanceSuggestions: [],
      bestPractices: [],
      securityScore,
      costEstimate,
      performanceScore,
    };
  }
}