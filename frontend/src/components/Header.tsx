import React from "react";
import { Music, Home, Upload, BarChart3 } from "lucide-react";

const Header: React.FC = () => {
  return (
    <header className="header">
      <div className="container header__container">
        <a href="/" className="header__logo">
          <Music size={32} />
          <span className="gradient-text">MIDI Studio</span>
        </a>

        <nav className="header__nav">
          <a href="/" className="active">
            <Home size={18} />
            Home
          </a>
          <a href="#upload">
            <Upload size={18} />
            Upload
          </a>
          <a href="#analysis">
            <BarChart3 size={18} />
            Analysis
          </a>
        </nav>
      </div>
    </header>
  );
};

export default Header;
