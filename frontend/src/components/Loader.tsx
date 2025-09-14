import React from "react";

interface LoaderProps {
  text?: string;
}

const Loader: React.FC<LoaderProps> = ({ text = "Loading..." }) => {
  return (
    <div className="loader">
      <div className="loader__spinner"></div>
      <div className="loading-text">{text}</div>
    </div>
  );
};

export default Loader;
