import React from 'react';

function OutputConsole({ output, status }) {
  const getTextColorClass = () => {
    switch (status) {
      case 'success':
        return 'text-accent-green';
      case 'error':
        return 'text-accent-red';
      case 'running':
        return 'text-accent-blue animate-pulse';
      default:
        return 'text-gray-700 dark:text-text-dark';
    }
  };

  return (
    <pre className={`p-2 rounded-md ${getTextColorClass()} font-mono overflow-auto text-sm`}>
      {output || 'Your program output will appear here.'}
    </pre>
  );
}

export default OutputConsole;