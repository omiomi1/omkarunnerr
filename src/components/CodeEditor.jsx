import React from 'react';
import Editor from '@monaco-editor/react';

function CodeEditor({ code, onCodeChange, language, theme }) {
  const handleEditorChange = (value, event) => {
    onCodeChange(value);
  };

  const getMonacoLanguage = (lang) => {
    switch (lang) {
      case 'python':
        return 'python';
      case 'javascript':
        return 'javascript';
      case 'cpp':
        return 'cpp';
      case 'java':
        return 'java';
      default:
        return 'plaintext';
    }
  };

  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        language={getMonacoLanguage(language)}
        theme={theme}
        value={code}
        onChange={handleEditorChange}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          scrollBeyondLastLine: false,
          wordWrap: 'on',
          automaticLayout: true,
          fontFamily: 'Fira Code, monospace',
          fontLigatures: true,
        }}
      />
    </div>
  );
}

export default CodeEditor;