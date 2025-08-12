import React, { useState } from 'react';

interface Document {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
}

const DocumentManager: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newFiles = Array.from(event.target.files).map(file => ({
        id: Date.now().toString() + Math.random().toString(36).substring(2, 9), // Simple unique ID
        name: file.name,
        size: file.size,
        uploadedAt: new Date().toLocaleString(),
      }));
      setDocuments(prevDocs => [...prevDocs, ...newFiles]);
    }
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments(prevDocs => prevDocs.filter(doc => doc.id !== id));
  };

  return (
    <div className="document-manager">
      <h2>Document Management</h2>
      <section className="document-upload">
        <h3>Upload Documents</h3>
        <input type="file" multiple onChange={handleFileUpload} />
        <p>Select one or more research documents to upload.</p>
      </section>
      <section className="document-list">
        <h3>Your Documents</h3>
        {documents.length === 0 ? (
          <p>No documents uploaded yet.</p>
        ) : (
          <ul>
            {documents.map(doc => (
              <li key={doc.id}>
                <span>{doc.name} ({doc.size} bytes) - Uploaded: {doc.uploadedAt}</span>
                <button onClick={() => handleDeleteDocument(doc.id)}>Delete</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default DocumentManager;