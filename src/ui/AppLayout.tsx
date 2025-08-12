import React from 'react';

interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div className="app-layout">
      <header className="app-header">
        <h1>Super Research Writer</h1>
        <nav>
          {/* Navigation links will go here */}
          <ul>
            <li><a href="#chat">Chat</a></li>
            <li><a href="#settings-panel">Settings Panel</a></li>
            <li><a href="#documents">Documents</a></li>
            <li><a href="#preview">Preview</a></li>
            <li><a href="#settings">Old Settings</a></li> {/* Keep for now if needed */}
            <li><a href="#history">History</a></li>
            <li><a href="#mcp">MCP</a></li>
            <li><a href="#modes">Modes</a></li>
            <li><a href="#profile">Profile</a></li>
          </ul>
        </nav>
      </header>
      <main className="app-content">
        {children}
      </main>
      <footer className="app-footer">
        <p>© 2025 Super Research Writer</p>
      </footer>
    </div>
  );
};

export default AppLayout;