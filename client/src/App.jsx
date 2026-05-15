import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full">
          <h1 className="text-4xl font-bold text-primary mb-2">Antigraviti CRM</h1>
          <p className="text-gray-500 mb-6">Comercializadora Garza</p>
          <div className="bg-gray-100 p-4 rounded-lg animate-pulse">
            <p className="text-sm font-medium text-gray-700">Sistema Base Instalado 🚀</p>
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;
