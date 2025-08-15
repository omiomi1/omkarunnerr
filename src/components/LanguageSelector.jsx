import React from 'react';

function LanguageSelector({ selectedLanguage, onSelectLanguage }) {
  const languages = [
    { name: 'Python', value: 'python' },
    { name: 'JavaScript', value: 'javascript' },
    { name: 'C++', value: 'cpp' },
    { name: 'Java', value: 'java' },
  ];

  return (
    <div className="relative inline-block">
      <select
        value={selectedLanguage}
        onChange={(e) => onSelectLanguage(e.target.value)}
        className="block w-full py-2 px-3 border border-gray-300 dark:border-tertiary-dark bg-white dark:bg-tertiary-dark rounded-md shadow-sm focus:outline-none focus:ring-accent-blue focus:border-accent-blue sm:text-sm appearance-none transition duration-200 ease-in-out pr-8 cursor-pointer dark:text-text-light"
        aria-label="Select programming language"
      >
        {languages.map((lang) => (
          <option key={lang.value} value={lang.value}>
            {lang.name}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-300">
        <svg
          className="fill-current h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
        >
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
        </svg>
      </div>
    </div>
  );
}

export default LanguageSelector;