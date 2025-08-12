import * as React from 'react';
import { useState, useEffect } from 'react';
import { ResearchFramework } from '../../research';
import { Template } from '../../research/types';
import { GenerationEngineOptions } from '../../research/generation/types';

/**
 * Generation Panel Props
 */
interface GenerationPanelProps {
  researchFramework: ResearchFramework;
}

/**
 * Generation Panel
 * 
 * This component provides a user interface for generating research papers.
 */
export const GenerationPanel: React.FC<GenerationPanelProps> = ({ researchFramework }) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [topic, setTopic] = useState<string>('');
  const [wordCount, setWordCount] = useState<number>(5000);
  const [citationStyle, setCitationStyle] = useState<string>('apa');
  const [academicLevel, setAcademicLevel] = useState<string>('graduate');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedResult, setGeneratedResult] = useState<any>(null);

  useEffect(() => {
    const templatesModule = researchFramework.getTemplatesModule();
    setTemplates(templatesModule.getAllTemplates());
  }, [researchFramework]);

  const handleGenerate = async () => {
    if (!selectedTemplate || !topic) {
      // TODO: Show an error message to the user
      return;
    }

    setIsGenerating(true);
    setGeneratedResult(null);

    try {
      const generationEngine = researchFramework.getGenerationEngine();
      const template = templates.find(t => t.id === selectedTemplate);
      
      if (template) {
        const options: GenerationEngineOptions = {
          template,
          topic,
          requirements: {
            wordCount,
            citationStyle,
            academicLevel
          }
        };

        const result = await generationEngine.generate(options);
        setGeneratedResult(result);
      }
    } catch (error) {
      console.error('Error generating research paper:', error);
      // TODO: Show an error message to the user
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="generation-panel">
      <h3>Generate Research Paper</h3>
      
      <div className="form-group">
        <label>Select Template:</label>
        <select
          value={selectedTemplate}
          onChange={(e) => setSelectedTemplate(e.target.value)}
        >
          <option value="">-- Select a template --</option>
          {templates.map(template => (
            <option key={template.id} value={template.id}>
              {template.name}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Research Topic:</label>
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Enter your research topic"
        />
      </div>

      <div className="form-group">
        <label>Word Count:</label>
        <input
          type="number"
          value={wordCount}
          onChange={(e) => setWordCount(parseInt(e.target.value, 10))}
        />
      </div>

      <div className="form-group">
        <label>Citation Style:</label>
        <select
          value={citationStyle}
          onChange={(e) => setCitationStyle(e.target.value)}
        >
          <option value="apa">APA</option>
          <option value="mla">MLA</option>
          <option value="chicago">Chicago</option>
        </select>
      </div>

      <div className="form-group">
        <label>Academic Level:</label>
        <select
          value={academicLevel}
          onChange={(e) => setAcademicLevel(e.target.value)}
        >
          <option value="high-school">High School</option>
          <option value="undergraduate">Undergraduate</option>
          <option value="graduate">Graduate</option>
          <option value="doctorate">Doctorate</option>
        </select>
      </div>

      <button onClick={handleGenerate} disabled={isGenerating}>
        {isGenerating ? 'Generating...' : 'Generate Paper'}
      </button>

      {generatedResult && (
        <div className="generated-result">
          <h4>{generatedResult.title}</h4>
          <p><strong>Abstract:</strong> {generatedResult.abstract}</p>
          {generatedResult.sections.map((section: any, index: number) => (
            <div key={index}>
              <h5>{section.title}</h5>
              <p>{section.content}</p>
            </div>
          ))}
          <h5>Bibliography</h5>
          <pre>{generatedResult.bibliography}</pre>
        </div>
      )}
    </div>
  );
};