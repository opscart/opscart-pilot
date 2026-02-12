import JSZip from 'jszip';
import { GeneratedCode } from './codegen';

export async function downloadCodeAsZip(code: GeneratedCode, projectName: string = 'kubernetes-app') {
  const zip = new JSZip();

  // Create kubernetes folder
  const k8sFolder = zip.folder('kubernetes');
  
  if (k8sFolder) {
    // Deployments
    if (code.yaml.deployments.length > 0) {
      const deploymentsFolder = k8sFolder.folder('deployments');
      code.yaml.deployments.forEach((content, idx) => {
        deploymentsFolder?.file(`deployment-${idx + 1}.yaml`, content);
      });
    }

    // Services
    if (code.yaml.services.length > 0) {
      const servicesFolder = k8sFolder.folder('services');
      code.yaml.services.forEach((content, idx) => {
        servicesFolder?.file(`service-${idx + 1}.yaml`, content);
      });
    }

    // ConfigMaps
    if (code.yaml.configmaps.length > 0) {
      const configmapsFolder = k8sFolder.folder('configmaps');
      code.yaml.configmaps.forEach((content, idx) => {
        configmapsFolder?.file(`configmap-${idx + 1}.yaml`, content);
      });
    }

    // Secrets
    if (code.yaml.secrets.length > 0) {
      const secretsFolder = k8sFolder.folder('secrets');
      code.yaml.secrets.forEach((content, idx) => {
        secretsFolder?.file(`secret-${idx + 1}.yaml`, content);
      });
    }

    // Ingresses
    if (code.yaml.ingresses.length > 0) {
      const ingressesFolder = k8sFolder.folder('ingresses');
      code.yaml.ingresses.forEach((content, idx) => {
        ingressesFolder?.file(`ingress-${idx + 1}.yaml`, content);
      });
    }
  }

  // Create helm-chart folder
  const helmFolder = zip.folder('helm-chart');
  if (helmFolder) {
    helmFolder.file('Chart.yaml', code.helm.chartYaml);
    helmFolder.file('values.yaml', code.helm.valuesYaml);

    const templatesFolder = helmFolder.folder('templates');
    Object.entries(code.helm.templates).forEach(([filename, content]) => {
      templatesFolder?.file(filename, content);
    });
  }

  // Add README
  zip.file('README.md', code.readme);

  // Generate and download
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${projectName}-${Date.now()}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}