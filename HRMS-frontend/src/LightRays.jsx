import React from 'react';

const LightRays = ({ raysColor = '#4232c1', className = '' }) => {
  return (
    <div className={`light-rays-container ${className}`} style={{ '--ray-color': raysColor }}>
      <div className="ray ray-1"></div>
      <div className="ray ray-2"></div>
      <div className="ray ray-3"></div>
      <div className="ray ray-4"></div>
      <div className="ray ray-5"></div>
    </div>
  );
};

export default LightRays;
