import { Github, Heart, Mail, Twitter } from "lucide-react";
import React from "react";

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__container">
          <div className="footer__section">
            <h3>MIDI Studio</h3>
            <p>Advanced MIDI visualization and analysis tool powered by AI.</p>
          </div>

          <div className="footer__section">
            <h3>Features</h3>
            <ul>
              <li>
                <a href="#upload">MIDI Upload</a>
              </li>
              <li>
                <a href="#visualization">Piano Roll</a>
              </li>
              <li>
                <a href="#analysis">AI Analysis</a>
              </li>
              <li>
                <a href="#export">Data Export</a>
              </li>
            </ul>
          </div>

          <div className="footer__section">
            <h3>Resources</h3>
            <ul>
              <li>
                <a href="#docs">Documentation</a>
              </li>
              <li>
                <a href="#api">API Reference</a>
              </li>
              <li>
                <a href="#examples">Examples</a>
              </li>
              <li>
                <a href="#support">Support</a>
              </li>
            </ul>
          </div>

          <div className="footer__section">
            <h3>Connect</h3>
            <ul>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github size={16} /> GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Twitter size={16} /> Twitter
                </a>
              </li>
              <li>
                <a href="mailto:contact@midistudio.dev">
                  <Mail size={16} /> Email
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>
            Made with <Heart size={14} className="gradient-text" /> for music
            producers and developers
          </p>
          <p>&copy; 2024 MIDI Studio. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
