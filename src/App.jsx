import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from './components/Header';
import CodeEditor from './components/CodeEditor';
import LanguageSelector from './components/LanguageSelector';
import OutputConsole from './components/OutputConsole';
import ThemeToggle from './components/ThemeToggle';

// Base URL for your backend API
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

function App() {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [output, setOutput] = useState('');
  const [status, setStatus] = useState('idle'); // idle, running, success, error
  const [theme, setTheme] = useState(() => {
    // Initialize theme from localStorage or default to 'dark'
    if (localStorage.getItem('theme') === 'light') {
      return 'light';
    }
    if (localStorage.getItem('theme') === 'dark') {
      return 'dark';
    }
    // Default to dark if no preference or system preference is dark
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    // Apply theme class to body and save to localStorage
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleRunCode = async () => {
    if (!code.trim()) {
      setOutput('Please enter code to run.');
      setStatus('error');
      return;
    }

    setStatus('running');
    setOutput('Running your code...');

    try {
      const response = await axios.post(`${API_BASE_URL}/run`, {
        code,
        language,
      });

      const { output, error, runtime } = response.data;

      if (error) {
        setOutput(`Error:\n${error}\n\nRuntime: ${runtime || 'N/A'}`);
        setStatus('error');
      } else {
        setOutput(`Output:\n${output}\n\nRuntime: ${runtime || 'N/A'}`);
        setStatus('success');
      }
    } catch (err) {
      console.error('Error running code:', err);
      let errorMessage = 'An unexpected error occurred.';
      if (err.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        errorMessage = `Server Error: ${err.response.status} - ${err.response.data.message || err.response.data}`;
      } else if (err.request) {
        // The request was made but no response was received
        errorMessage = 'No response from server. Check your network connection or server status.';
      } else {
        // Something happened in setting up the request that triggered an Error
        errorMessage = `Request Error: ${err.message}`;
      }
      setOutput(`Failed to execute code: ${errorMessage}`);
      setStatus('error');
    }
  };

  const handleClearEditor = () => {
    setCode('');
    setOutput('');
    setStatus('idle');
  };

  const editorTheme = theme === 'dark' ? 'vs-dark' : 'vs-light';

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-100 dark:bg-primary-dark text-gray-900 dark:text-text-light transition-colors duration-300">
      <Header />
      <div className="flex flex-1 flex-col lg:flex-row p-4 overflow-hidden">
        {/* Left Panel: Editor */}
        <div className="flex-1 flex flex-col bg-white dark:bg-secondary-dark rounded-lg shadow-xl overflow-hidden mb-4 lg:mb-0 lg:mr-4 transition-all duration-300 animate-slide-up">
          <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-tertiary-dark">
            <LanguageSelector selectedLanguage={language} onSelectLanguage={setLanguage} />
            <div className="flex items-center space-x-2">
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
              <button
                onClick={handleClearEditor}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-opacity-75 transition duration-200 ease-in-out transform hover:scale-105"
                title="Clear Editor and Output"
              >
                Clear
              </button>
              <button
                onClick={handleRunCode}
                className={`px-6 py-2 rounded-md font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-opacity-75 transition duration-200 ease-in-out transform hover:scale-105
                  ${status === 'running' ? 'bg-gray-400 dark:bg-gray-600 cursor-not-allowed' : 'bg-accent-blue hover:bg-blue-700 focus:ring-blue-400'}
                  text-white flex items-center justify-center`}
                disabled={status === 'running'}
                title="Run Code"
              >
                {status === 'running' ? (
                  <>
                    <span className="dot-pulse-1 w-2 h-2 bg-white rounded-full mx-0.5 animate-pulse-dot" style={{ animationDelay: '0s' }}></span>
                    <span className="dot-pulse-2 w-2 h-2 bg-white rounded-full mx-0.5 animate-pulse-dot" style={{ animationDelay: '0.2s' }}></span>
                    <span className="dot-pulse-3 w-2 h-2 bg-white rounded-full mx-0.5 animate-pulse-dot" style={{ animationDelay: '0.4s' }}></span>
                    <span className="ml-2">Running...</span>
                  </>
                ) : (
                  'Run'
                )}
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-hidden relative">
            <CodeEditor
              code={code}
              onCodeChange={setCode}
              language={language}
              theme={editorTheme}
            />
          </div>
        </div>

        {/* Right Panel: Output Console */}
        <div className="flex-1 flex flex-col bg-white dark:bg-secondary-dark rounded-lg shadow-xl overflow-hidden transition-all duration-300 animate-slide-up lg:max-w-[40%]">
          <div className="p-3 border-b border-gray-200 dark:border-tertiary-dark font-semibold text-lg dark:text-text-light">
            Output Console
          </div>
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar text-sm font-mono whitespace-pre-wrap break-words">
            <OutputConsole output={output} status={status} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;