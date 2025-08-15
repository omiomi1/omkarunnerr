import React from 'react';

function Header() {
  return (
    <header className="bg-gray-800 dark:bg-gray-900 text-white py-4 px-6 shadow-lg flex justify-between items-center transition-colors duration-300">
      <h1 className="text-3xl font-bold font-sans tracking-wide">
        <span className="text-accent-blue">Omka</span>Runner<span className="text-accent-green">.code</span>
      </h1>
      <nav className="hidden md:flex space-x-6 text-lg">
        <a href="#features" className="hover:text-accent-blue transition-colors duration-200">Features</a>
        <a href="#about" className="hover:text-accent-blue transition-colors duration-200">About</a>
        <a href="#contact" className="hover:text-accent-blue transition-colors duration-200">Contact</a>
      </nav>
    </header>
  );
}

export default Header;