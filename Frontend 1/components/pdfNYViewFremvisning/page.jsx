"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import "./pdfNyViewFremvisning.css";

/**
AM denne komponenten viser PDF-filer for en spesifikk klubb.
AI hjelp: API-integrasjon, state management og feilhåndtering. Denne uheldighvis fungwerer ikke i Heroku sin deployment
kan bare brukes i localhost.
@param {string} klubbId - ID-en til klubben hvis PDF-filer skal vises.
 */

const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

export default function PdfKlubbDisplay({ klubbId }) {
  const [pdfs, setPdfs] = useState([]);
  const [selectedPdf, setSelectedPdf] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPdfs = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/klubb/${klubbId}/pdf`);
        setPdfs(response.data);
      } catch (err) {
        setError("Klarte ikke å hente PDF-er.");
      } finally {
        setIsLoading(false);
      }
    };

    if (klubbId) {
      fetchPdfs();
    }
  }, [klubbId]);

  const handleSelectChange = (e) => {
    const selectedId = e.target.value;
    const pdf = pdfs.find((p) => p.id === selectedId);
    setSelectedPdf(pdf);
  };

  return (
    <div className="pdf-container">
      <h2>PDF-visning for klubb</h2>

      {isLoading && <p>Laster PDF-filer...</p>}
      {error && <p className="error-message">{error}</p>}

      {!isLoading && pdfs.length > 0 && (
        <>
          <select onChange={handleSelectChange} value={selectedPdf?.id || ""}>
            <option value="">Velg en PDF</option>
            {pdfs.map((pdf) => (
              <option key={pdf.id} value={pdf.id}>
                {pdf.filename}
              </option>
            ))}
          </select>

          {selectedPdf && (
            <div className="pdf-viewer">
              <iframe
                src={`${BASE_URL}/klubb/${klubbId}/pdf/${selectedPdf.id}`}
                width="100%"
                height="600px"
                style={{ border: "1px solid #ccc", marginTop: "1rem" }}
              ></iframe>
            </div>
          )}
        </>
      )}
    </div>
  );
}
