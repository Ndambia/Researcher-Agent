import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import * as dotenv from 'dotenv';
import { ResearchFramework } from './research';

// Load environment variables
dotenv.config();

// Create Express application
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize Research Framework
const researchFramework = new ResearchFramework({
  localModeEnabled: process.env.ENABLE_LOCAL_MODE === 'true',
  telemetryEnabled: process.env.ENABLE_TELEMETRY === 'true',
  logLevel: process.env.LOG_LEVEL || 'info',
  environment: process.env.NODE_ENV || 'development',
  storage: {
    type: 'local',
    path: process.env.STORAGE_PATH || './data'
  },
  models: {
    default: process.env.DEFAULT_MODEL_PROVIDER || 'local',
    providers: {
      local: {
        enabled: true,
        modelPath: process.env.LOCAL_MODEL_PATH || './models/research-model'
      },
      openai: {
        enabled: !!process.env.OPENAI_API_KEY,
        apiKey: process.env.OPENAI_API_KEY || '',
        defaultModel: process.env.OPENAI_MODEL || 'gpt-4'
      },
      anthropic: {
        enabled: !!process.env.ANTHROPIC_API_KEY,
        apiKey: process.env.ANTHROPIC_API_KEY || '',
        defaultModel: process.env.ANTHROPIC_MODEL || 'claude-3-opus-20240229'
      },
      ollama: {
        enabled: !!process.env.OLLAMA_BASE_URL,
        baseUrl: process.env.OLLAMA_BASE_URL || ''
      },
      kilocode: {
        enabled: !!process.env.KILOCODE_API_KEY,
        apiKey: process.env.KILOCODE_API_KEY || '',
        baseUrl: process.env.KILOCODE_BASE_URL,
        defaultModel: process.env.KILOCODE_MODEL || 'kilo-research-v1'
      },
      openrouter: {
        enabled: !!process.env.OPENROUTER_API_KEY,
        apiKey: process.env.OPENROUTER_API_KEY || '',
        baseUrl: process.env.OPENROUTER_BASE_URL,
        defaultModel: process.env.OPENROUTER_MODEL || 'openai/gpt-4-turbo-preview'
      },
      gemini: {
        enabled: !!process.env.GEMINI_API_KEY,
        apiKey: process.env.GEMINI_API_KEY || '',
        defaultModel: process.env.GEMINI_MODEL || 'gemini-1.5-pro',
        projectId: process.env.GEMINI_PROJECT_ID
      }
    }
  }
});

// Health check endpoint
app.get('/health', (req: any, res: any) => {
  res.status(200).json({ status: 'ok' });
});

// Readiness check endpoint
app.get('/ready', (req: any, res: any) => {
  res.status(200).json({ status: 'ready' });
});

// API routes
app.use('/api/research', createResearchRouter(researchFramework));

// Start server
app.listen(port, () => {
  console.log(`Super Research Writer server running on port ${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Local Mode: ${process.env.ENABLE_LOCAL_MODE === 'true' ? 'Enabled' : 'Disabled'}`);
  console.log(`Telemetry: ${process.env.ENABLE_TELEMETRY === 'true' ? 'Enabled' : 'Disabled'}`);
});

// Create research router
function createResearchRouter(framework: ResearchFramework) {
  const router = express.Router();

  // Search endpoint
  router.post('/search', async (req: any, res: any) => {
    try {
      const { query } = req.body;
      const retrievalModule = framework.getRetrievalModule();
      const results = await retrievalModule.retrieve(query);
      res.json(results);
    } catch (error: any) {
      console.error('Error searching:', error);
      res.status(500).json({ error: 'An error occurred while searching' });
    }
  });

  // Citations endpoints
  router.get('/citations', (req, res) => {
    try {
      const citationModule = framework.getCitationModule();
      const citations = citationModule.getAllCitations();
      res.json(citations);
    } catch (error) {
      console.error('Error getting citations:', error);
      res.status(500).json({ error: 'An error occurred while getting citations' });
    }
  });

  router.post('/citations', async (req: any, res: any) => {
    try {
      const citation = req.body;
      const citationModule = framework.getCitationModule();
      const newCitation = await citationModule.addCitation(citation);
      res.status(201).json(newCitation);
    } catch (error: any) {
      console.error('Error adding citation:', error);
      res.status(500).json({ error: 'An error occurred while adding citation' });
    }
  });

  router.delete('/citations/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const citationModule = framework.getCitationModule();
      await citationModule.deleteCitation(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting citation:', error);
      res.status(500).json({ error: 'An error occurred while deleting citation' });
    }
  });

  // Templates endpoints
  router.get('/templates', (req, res) => {
    try {
      const templatesModule = framework.getTemplatesModule();
      const templates = templatesModule.getAllTemplates();
      res.json(templates);
    } catch (error) {
      console.error('Error getting templates:', error);
      res.status(500).json({ error: 'An error occurred while getting templates' });
    }
  });

  router.get('/templates/instances', (req, res) => {
    try {
      const templatesModule = framework.getTemplatesModule();
      const instances = templatesModule.getAllTemplateInstances();
      res.json(instances);
    } catch (error) {
      console.error('Error getting template instances:', error);
      res.status(500).json({ error: 'An error occurred while getting template instances' });
    }
  });

  router.post('/templates/instances', async (req: any, res: any) => {
    try {
      const { templateId, title } = req.body;
      const templatesModule = framework.getTemplatesModule();
      const instance = await templatesModule.openTemplateInstance(templateId, title);
      res.status(201).json(instance);
    } catch (error: any) {
      console.error('Error creating template instance:', error);
      res.status(500).json({ error: 'An error occurred while creating template instance' });
    }
  });

  router.delete('/templates/instances/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const templatesModule = framework.getTemplatesModule();
      await templatesModule.deleteTemplateInstance(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting template instance:', error);
      res.status(500).json({ error: 'An error occurred while deleting template instance' });
    }
  });

  // Export endpoint
  router.post('/export', async (req, res) => {
    try {
      const { citations, style, format } = req.body;
      const citationModule = framework.getCitationModule();
      const content = await citationModule.exportBibliography(citations, { style, format });
      res.json({ content });
    } catch (error: any) {
      console.error('Error exporting bibliography:', error);
      res.status(500).json({ error: 'An error occurred while exporting bibliography' });
    }
  });

  // Privacy settings endpoint
  router.get('/privacy/settings', (req, res) => {
    try {
      const privacyModule = framework.getPrivacyModule();
      const settings = privacyModule.getSettings();
      res.json(settings);
    } catch (error) {
      console.error('Error getting privacy settings:', error);
      res.status(500).json({ error: 'An error occurred while getting privacy settings' });
    }
  });

  router.put('/privacy/settings', async (req: any, res: any) => {
    try {
      const settings = req.body;
      const privacyModule = framework.getPrivacyModule();
      await privacyModule.updateSettings(settings);
      res.json(privacyModule.getSettings());
    } catch (error: any) {
      console.error('Error updating privacy settings:', error);
      res.status(500).json({ error: 'An error occurred while updating privacy settings' });
    }
  });

  return router;
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

export default app;