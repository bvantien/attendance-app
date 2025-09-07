import React from "react";
import { BeatLoader } from "react-spinners";
import "./LoadingSpinner.css";

const LoadingSpinner = () => {
  return (
    <div className="spinner-container">
      <BeatLoader />
    </div>
  );
};

export default LoadingSpinner;
