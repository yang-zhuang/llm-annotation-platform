import React from 'react';
import { Header } from './components/Header';
import { MainWorkspace } from './components/MainWorkspace';
import { Footer } from './components/Footer';

function App() {
  return (
      <div className="flex flex-col h-screen w-screen bg-slate-50 font-sans">
        <Header />
        <MainWorkspace />
        <Footer />
      </div>
  );
}

export default App;