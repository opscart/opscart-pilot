# 🚀 OpsCart Pilot

**AI-Powered Kubernetes Workflow Designer**

Design Kubernetes architectures visually, get AI-powered insights, and generate ready to deploy code in minutes.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Features

### 🎨 Visual Workflow Designer
- **Drag-and-drop interface** for building Kubernetes architectures
- **5 core components**: Frontend, Backend, Database, Ingress, Config
- **Real-time validation** of component connections
- **Visual feedback** with color-coded components and validation states

### 🤖 AI-Powered Analysis
- **Security scoring** based on CIS Kubernetes Benchmarks (0-100)
- **Cost estimation** with monthly cloud infrastructure costs
- **Performance scoring** for configuration quality
- **Automated recommendations** for optimization

### ⚙️ Code Generation
- **Kubernetes YAML manifests** (Deployments, Services, ConfigMaps, Secrets, Ingresses)
- **Helm charts** with templates and values
- **Complete README** with deployment instructions
- **Download as ZIP** with proper folder structure

### 💾 Workflow Management
- **Save/Load workflows** to browser localStorage
- **Export workflows** as JSON
- **Persistent sessions** across page refreshes

---
## 📸 Screenshots

### Visual Workflow Designer
![Workflow Designer](screenshots/workflow-designer.png)
*Drag-and-drop interface for building Kubernetes architectures*

### AI-Powered Analysis
![AI Analysis](screenshots/ai-analysis.png)
*Security scoring, cost estimation, and performance insights*

### Code Generation
![Code Generation](screenshots/code-generation.png)
*Production-ready Kubernetes YAML and Helm charts*

### Component Properties
![Properties Panel](screenshots/component-properties.png)
*Detailed configuration for each component*

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- OpenAI API key (for AI analysis features)

### Installation

```bash
# Clone the repository
git clone https://github.com/opscart/opscart-pilot.git
cd opscart-pilot

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Add your OpenAI API key to .env.local
NEXT_PUBLIC_OPENAI_API_KEY=sk-your-key-here

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📖 Usage

### 1. Design Your Architecture
- Drag components from the sidebar onto the canvas
- Click components to edit their properties (name, image, resources, etc.)
- Connect components by dragging from connection points

### 2. Validate & Analyze
- Click **"✓ Validate"** to check for configuration issues
- Click **"🤖 AI Analyze"** to get security, cost, and performance insights
- Review recommendations and scores

### 3. Generate Code
- Click **"⚙️ Generate Code"** to create Kubernetes manifests
- Browse through generated YAML files, Helm charts, and README
- Click **"⬇️ Download All"** to get a ZIP file with complete structure

### 4. Deploy
```bash
# Extract downloaded ZIP
cd opscart-kubernetes-app-*/

# Deploy with kubectl
kubectl apply -f kubernetes/

# Or deploy with Helm
helm install my-app ./helm-chart
```

---

## 🏗️ Architecture

### Tech Stack
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **UI Library**: React Flow for visual diagrams
- **Styling**: Tailwind CSS + inline styles
- **AI**: OpenAI GPT-4 for analysis
- **File Generation**: JSZip for downloads

### Project Structure
```
opscart-pilot/
├── src/
│   ├── app/
│   │   ├── page.tsx          # Main application page
│   │   └── layout.tsx        # Root layout
│   ├── components/
│   │   ├── Canvas.tsx        # Main workflow canvas
│   │   ├── Sidebar.tsx       # Component library
│   │   ├── ComponentNode.tsx # Visual component nodes
│   │   ├── PropertiesPanel.tsx
│   │   ├── ValidationPanel.tsx
│   │   ├── AIAnalysisPanel.tsx
│   │   ├── CodePreview.tsx
│   │   └── Toolbar.tsx
│   ├── lib/
│   │   ├── validation.ts     # Workflow validation logic
│   │   ├── ai.ts            # AI analysis integration
│   │   ├── scoring.ts       # Security/performance scoring
│   │   ├── codegen.ts       # Kubernetes code generation
│   │   └── download.ts      # ZIP file creation
│   └── types/
│       └── workflow.ts      # TypeScript interfaces
├── public/                  # Static assets
└── package.json
```

---

## 🎯 Component Types

| Component | Icon | Purpose | Properties |
|-----------|------|---------|------------|
| **Frontend** | 🖥️ | Web UI layer | Image, Replicas, Port, Resources |
| **Backend** | ⚙️ | API service | Image, Replicas, Port, Resources |
| **Database** | 🗄️ | Data storage | Type (PostgreSQL/MySQL/Redis/MongoDB), Storage |
| **Ingress** | 🌐 | External access | Domain, Path, TLS |
| **Config** | 📝 | Configuration | Secret/ConfigMap, Key-value pairs |

---

## 🔒 Security Features

- **CIS Kubernetes Benchmark compliance**
  - Non-root containers
  - Read-only root filesystems  
  - Capability dropping
  - Resource limits
- **Security scoring algorithm** based on best practices
- **Automated vulnerability detection**
- **Network policy recommendations**

---

## 💰 Cost Estimation

The AI analyzes your workflow and estimates monthly costs based on:
- **Compute resources** (CPU/Memory across all pods)
- **Storage volumes** (PersistentVolumeClaims)
- **Network egress** (for Ingress resources)

Uses AWS pricing as baseline (~$15/vCPU/month, ~$7.5/GB RAM/month)

---

## 🧪 Development

### Run Tests
```bash
npm run test
```

### Build for Production
```bash
npm run build
npm start
```

### Lint
```bash
npm run lint
```

---

## 🗺️ Roadmap

### Version 1.1 (Planned)
- [ ] Additional components (Redis, RabbitMQ, Elasticsearch, Jobs)
- [ ] Template library (e-commerce, SaaS, microservices)
- [ ] Export to PNG/SVG
- [ ] Undo/Redo functionality
- [ ] Keyboard shortcuts

### Version 2.0 (Future)
- [ ] NetworkPolicy visual editor
- [ ] RBAC configuration
- [ ] Multi-environment support (dev/staging/prod)
- [ ] GitOps integration (ArgoCD/Flux)
- [ ] Real cluster validation
- [ ] Team collaboration

---

## 📊 Project Stats

- **Development time**: 12 hours
- **Lines of code**: ~3,500
- **Components**: 12 React components
- **AI integration**: OpenAI GPT-4
- **Code generation**: Full K8s + Helm

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Shamsher Khan**
- Senior DevOps Engineer @ GlobalLogic (Hitachi Group)
- IEEE Senior Member
- Website: [OpsCart.com](https://opscart.com)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/shamsher-khan)

---

## 🙏 Acknowledgments

- [React Flow](https://reactflow.dev/) for the excellent diagram library
- [OpenAI](https://openai.com/) for GPT-4 API
- [Next.js](https://nextjs.org/) team for the amazing framework
- [Tailwind CSS](https://tailwindcss.com/) for styling utilities

---

## 📧 Support

- **Issues**: [GitHub Issues](https://github.com/opscart/opscart-pilot/issues)
- **Email**: opscart.inc@gmail.com
- **Website**: [opscart.com](https://opscart.com)

---

## ⭐ Show Your Support

If you find this project useful, please consider giving it a ⭐ on GitHub!