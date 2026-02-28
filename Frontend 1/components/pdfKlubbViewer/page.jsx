"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import "./pdfKlubbViewer.css";

/**
AM Denne komponenten viser en liste over PDF-filer for en spesifikk klubb.
AI hjelp: API-integrasjon, state management og feilhåndtering. Denne uheldighvis fungwerer ikke i Heroku sin deployment, men ved
å bruke localhost fungerer det. 
@param {string} klubbId - ID-en til klubben hvis PDF-filer skal vises.
@returns {JSX.Element} Klubb PDF Viewer 
 */



const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

export default function PdfKlubbViewer({ klubbId }) {
  const [pdfs, setPdfs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPdfs = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/klubb/${klubbId}/pdf`);
        console.log("PDF-data:", response.data);
        setPdfs(response.data);
      } catch (err) {
        console.error("Feil ved henting av PDF:", err);
        setError("Klarte ikke å hente PDF-er.");
      } finally {
        setIsLoading(false);
      }
    };

    if (klubbId) {
      fetchPdfs();
    }
  }, [klubbId]);

  return (
    <div className="pdf-container">
      <h2>Klubb PDF Filer</h2>

      {isLoading && <p>Laster PDF-filer...</p>}
      {error && <p className="error-message">{error}</p>}
      {!isLoading && !error && pdfs.length === 0 && <p>Denne klubben har ingen PDF-filer</p>}

      <ul className="pdf-list">
        {pdfs.map((pdf) => (
          <li key={pdf.id} className="pdf-item">
            <div className="pdf-info">
              <span>{pdf.filename}</span>
              <span>{(pdf.size / 1000).toFixed(1)} KB</span>
            </div>
            <button
              className="pdf-button"
              onClick={() =>
                window.open(`${BASE_URL}/klubb/${klubbId}/pdf/${pdf.id}`, "_blank")
              }
            >
              Vis PDF
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
