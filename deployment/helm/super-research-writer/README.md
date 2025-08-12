# Super Research Writer Helm Chart

This Helm chart deploys the Super Research Writer framework on a Kubernetes cluster.

## Prerequisites

- Kubernetes 1.19+
- Helm 3.2.0+
- PV provisioner support in the underlying infrastructure (if persistence is enabled)

## Getting Started

### Add the Helm Repository

```bash
helm repo add super-research-writer https://charts.research-writer.example.com
helm repo update
```

### Install the Chart

To install the chart with the release name `my-release`:

```bash
helm install my-release super-research-writer/super-research-writer
```

The command deploys Super Research Writer on the Kubernetes cluster with default configuration. The [Parameters](#parameters) section lists the parameters that can be configured during installation.

### Uninstall the Chart

To uninstall/delete the `my-release` deployment:

```bash
helm uninstall my-release
```

## Parameters

### Global Parameters

| Name                      | Description                                     | Value                                    |
| ------------------------- | ----------------------------------------------- | ---------------------------------------- |
| `replicaCount`            | Number of replicas                              | `1`                                      |
| `image.repository`        | Image repository                                | `ghcr.io/super-research-writer/super-research-writer` |
| `image.pullPolicy`        | Image pull policy                               | `IfNotPresent`                           |
| `image.tag`               | Image tag (overrides the chart appVersion)      | `""`                                     |
| `imagePullSecrets`        | Image pull secrets                              | `[]`                                     |
| `nameOverride`            | Override the name of the chart                  | `""`                                     |
| `fullnameOverride`        | Override the full name of the chart             | `""`                                     |

### Service Account Parameters

| Name                                   | Description                                                | Value   |
| -------------------------------------- | ---------------------------------------------------------- | ------- |
| `serviceAccount.create`                | Create a service account                                   | `true`  |
| `serviceAccount.annotations`           | Annotations for the service account                        | `{}`    |
| `serviceAccount.name`                  | Name of the service account                                | `""`    |

### Pod Parameters

| Name                     | Description                                      | Value                  |
| ------------------------ | ------------------------------------------------ | ---------------------- |
| `podAnnotations`         | Annotations for the pods                         | `{}`                   |
| `podSecurityContext`     | Security context for the pods                    | Check `values.yaml`    |
| `securityContext`        | Security context for the containers              | Check `values.yaml`    |

### Service Parameters

| Name                     | Description                                      | Value        |
| ------------------------ | ------------------------------------------------ | ------------ |
| `service.type`           | Service type                                     | `ClusterIP`  |
| `service.port`           | Service port                                     | `80`         |
| `service.targetPort`     | Service target port                              | `3000`       |

### Ingress Parameters

| Name                     | Description                                      | Value                  |
| ------------------------ | ------------------------------------------------ | ---------------------- |
| `ingress.enabled`        | Enable ingress                                   | `false`                |
| `ingress.className`      | Ingress class name                               | `""`                   |
| `ingress.annotations`    | Ingress annotations                              | `{}`                   |
| `ingress.hosts`          | Ingress hosts                                    | Check `values.yaml`    |
| `ingress.tls`            | Ingress TLS configuration                        | `[]`                   |

### Resources Parameters

| Name                     | Description                                      | Value                  |
| ------------------------ | ------------------------------------------------ | ---------------------- |
| `resources.limits`       | Resource limits                                  | Check `values.yaml`    |
| `resources.requests`     | Resource requests                                | Check `values.yaml`    |

### Autoscaling Parameters

| Name                                           | Description                                      | Value    |
| ---------------------------------------------- | ------------------------------------------------ | -------- |
| `autoscaling.enabled`                          | Enable autoscaling                               | `false`  |
| `autoscaling.minReplicas`                      | Minimum number of replicas                       | `1`      |
| `autoscaling.maxReplicas`                      | Maximum number of replicas                       | `5`      |
| `autoscaling.targetCPUUtilizationPercentage`   | Target CPU utilization percentage                | `80`     |
| `autoscaling.targetMemoryUtilizationPercentage`| Target memory utilization percentage             | `80`     |

### Persistence Parameters

| Name                     | Description                                      | Value                  |
| ------------------------ | ------------------------------------------------ | ---------------------- |
| `persistence.enabled`    | Enable persistence                               | `true`                 |
| `persistence.storageClass`| Storage class                                   | `""`                   |
| `persistence.size`       | Size of the persistent volume                    | `10Gi`                 |
| `persistence.accessMode` | Access mode                                      | `ReadWriteOnce`        |

### Configuration Parameters

| Name                     | Description                                      | Value                  |
| ------------------------ | ------------------------------------------------ | ---------------------- |
| `config`                 | Application configuration                        | Check `values.yaml`    |

### Secrets Parameters

| Name                     | Description                                      | Value                  |
| ------------------------ | ------------------------------------------------ | ---------------------- |
| `secrets.create`         | Create secrets                                   | `true`                 |
| `secrets.openaiApiKey`   | OpenAI API key                                   | `""`                   |
| `secrets.anthropicApiKey`| Anthropic API key                                | `""`                   |
| `secrets.encryptionKey`  | Encryption key                                   | `""`                   |

### Vector Database Parameters

| Name                     | Description                                      | Value                  |
| ------------------------ | ------------------------------------------------ | ---------------------- |
| `vectorDb.enabled`       | Enable vector database                           | `true`                 |
| `vectorDb.image`         | Vector database image                            | Check `values.yaml`    |
| `vectorDb.service`       | Vector database service                          | Check `values.yaml`    |
| `vectorDb.persistence`   | Vector database persistence                      | Check `values.yaml`    |
| `vectorDb.resources`     | Vector database resources                        | Check `values.yaml`    |

### Local Models Parameters

| Name                     | Description                                      | Value                  |
| ------------------------ | ------------------------------------------------ | ---------------------- |
| `localModels.enabled`    | Enable local models                              | `false`                |
| `localModels.image`      | Local models image                               | Check `values.yaml`    |
| `localModels.service`    | Local models service                             | Check `values.yaml`    |
| `localModels.persistence`| Local models persistence                         | Check `values.yaml`    |
| `localModels.resources`  | Local models resources                           | Check `values.yaml`    |

### Object Storage Parameters

| Name                     | Description                                      | Value                  |
| ------------------------ | ------------------------------------------------ | ---------------------- |
| `objectStorage.enabled`  | Enable object storage                            | `false`                |
| `objectStorage.image`    | Object storage image                             | Check `values.yaml`    |
| `objectStorage.service`  | Object storage service                           | Check `values.yaml`    |
| `objectStorage.persistence`| Object storage persistence                     | Check `values.yaml`    |
| `objectStorage.resources`| Object storage resources                         | Check `values.yaml`    |
| `objectStorage.credentials`| Object storage credentials                     | Check `values.yaml`    |

## Configuration

### Application Configuration

The application configuration is stored in a ConfigMap. You can customize the configuration by modifying the `config` section in the `values.yaml` file.

### Secrets

The application secrets are stored in a Secret. You can customize the secrets by modifying the `secrets` section in the `values.yaml` file.

### Persistence

The application data is stored in a PersistentVolumeClaim. You can customize the persistence by modifying the `persistence` section in the `values.yaml` file.

### Vector Database

The vector database is deployed as a separate pod. You can customize the vector database by modifying the `vectorDb` section in the `values.yaml` file.

### Local Models

The local models are deployed as a separate pod. You can customize the local models by modifying the `localModels` section in the `values.yaml` file.

### Object Storage

The object storage is deployed as a separate pod. You can customize the object storage by modifying the `objectStorage` section in the `values.yaml` file.

## Examples

### Production Deployment

```yaml
# values-production.yaml
replicaCount: 3

image:
  repository: ghcr.io/super-research-writer/super-research-writer
  tag: 1.0.0

autoscaling:
  enabled: true
  minReplicas: 3
  maxReplicas: 10
  targetCPUUtilizationPercentage: 70
  targetMemoryUtilizationPercentage: 80

persistence:
  enabled: true
  storageClass: "managed-premium"
  size: 50Gi
  accessMode: ReadWriteMany

ingress:
  enabled: true
  className: nginx
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
  hosts:
    - host: research-writer.example.com
      paths:
        - path: /
          pathType: Prefix
  tls:
    - hosts:
        - research-writer.example.com
      secretName: super-research-writer-tls-prod

config:
  app:
    environment: production
  features:
    rag:
      embeddingModel: openai
    privacy:
      localModeDefault: true
      encryptionEnabled: true
  models:
    default: openai
    providers:
      openai:
        enabled: true
      anthropic:
        enabled: true
  telemetry:
    enabled: true

secrets:
  create: true
  openaiApiKey: "your-openai-api-key"
  anthropicApiKey: "your-anthropic-api-key"
  encryptionKey: "your-encryption-key"

vectorDb:
  enabled: true
  persistence:
    enabled: true
    storageClass: "managed-premium"
    size: 50Gi
    accessMode: ReadWriteMany
```

To deploy with these values:

```bash
helm install my-release super-research-writer/super-research-writer -f values-production.yaml