import React, { useState } from 'react';

interface RealtimePreviewProps {
  initialContent?: string;
}

const RealtimePreview: React.FC<RealtimePreviewProps> = ({ initialContent = '' }) => {
  const [content, setContent] = useState<string>(initialContent);

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(event.target.value);
  };

  return (
    <div className="realtime-preview">
      <h2>Real-time Paper Preview</h2>
      <div className="preview-controls">
        <textarea
          value={content}
          onChange={handleChange}
          placeholder="Start typing or paste your structured text here..."
          rows={10}
          cols={80}
        />
      </div>
      <div className="preview-display">
        <h3>Generated Paper Preview:</h3>
        <pre className="paper-content">{content}</pre>
      </div>
    </div>
  );
};

export default RealtimePreview;