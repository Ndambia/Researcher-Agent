import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { ResearchPanel } from '../ui/research-panel/ResearchPanel';
import { ResearchFramework } from '../research';

// CSS styles for the webview
import './styles.css';

// Declare the vscode API
declare global {
  interface Window {
    acquireVsCodeApi: () => {
      postMessage: (message: any) => void;
      getState: () => any;
      setState: (state: any) => void;
    };
  }
}

// Get the VS Code API
const vscode = window.acquireVsCodeApi();

// Create a container for the webview
const container = document.getElementById('root');

// Initialize the research framework
let researchFramework: ResearchFramework | null = null;

// Listen for messages from the extension
window.addEventListener('message', (event) => {
  const message = event.data;

  switch (message.type) {
    case 'init':
      // Initialize the research framework with the provided data
      researchFramework = new ResearchFramework(message.data);
      
      // Render the research panel
      if (container && researchFramework) {
        ReactDOM.render(
          <ResearchPanel researchFramework={researchFramework} />,
          container
        );
      }
      break;
      
    case 'update':
      // Update the research framework with new data
      if (researchFramework) {
        // Update the framework with new data
        // This would depend on the specific implementation of the framework
        
        // Re-render the research panel
        if (container) {
          ReactDOM.render(
            <ResearchPanel researchFramework={researchFramework} />,
            container
          );
        }
      }
      break;
      
    default:
      console.log('Unknown message type:', message.type);
  }
});

// Send a ready message to the extension
vscode.postMessage({
  type: 'ready'
});