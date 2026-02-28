"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import "./pdfSletter.css"; 



/** 
AM Denne komponenten håndterer sletting av PDF-filer for en spesifikk klubb.
AI hjelp: API-integrasjon, state management og feilhåndtering.
@param {string} klubbId - ID-en til klubben som PDF-ene tilhører.
*/

export default function PdfSletter({ klubbId }) {
  const [pdfs, setPdfs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;
  const fetchPdfs = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/klubb/${klubbId}/pdf`);
      setPdfs(response.data || []);
      setError(null);
    } catch (err) {
      console.error("Feil ved henting av PDF:", err);
      setError("Klarte ikke å hente PDF-er.");
      setPdfs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (klubbId) {
      fetchPdfs();
    }
  }, [klubbId]);

  const handleDelete = async (pdfId) => {
    const isConfirmed = window.confirm("Er du sikker på at du vil slette denne PDF-en?");
    if (!isConfirmed) return;

    setDeletingId(pdfId);
    try {
      await axios.delete(`${BASE_URL}/klubb/${klubbId}/pdf/${pdfId}`);
      // Oppdater listen etter sletting
      setPdfs(pdfs.filter(pdf => pdf.id !== pdfId));
    } catch (err) {
      console.error("Feil ved sletting av PDF:", err);
      setError("Klarte ikke å slette PDF.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="pdf-container">
      <h2>SLETT Klubb PDF Filer:</h2>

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
              className="delete-button"
              onClick={() => handleDelete(pdf.id)}
              disabled={deletingId === pdf.id}
            >
              {deletingId === pdf.id ? "Sletter..." : "Slett"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}