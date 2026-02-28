//KG
import React from 'react';
import './turneringPlate.css';

const TurneringPlate = ({ 
  bane, 
  dato, 
  hovedText, 
  subText,
  sted,
  fylke, 
  kommune,
  index 
}) => {
  return (
    <div className={index % 2 === 0 ? "turnering-plate1" : "turnering-plate2"}>
      <h2>{hovedText}</h2>
      <p>{subText}</p>
      <p><strong>Bane:</strong> {bane}</p>
      <p><strong>Sted:</strong> {sted || `${fylke}, ${kommune}`}</p>
      <p><strong>Dato:</strong> {new Date(dato).toLocaleDateString()}</p>
    </div>
  );
};

export default TurneringPlate;