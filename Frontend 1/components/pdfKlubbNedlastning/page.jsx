'use client';
import { useState } from 'react';
import axios from 'axios';
import './pdfKlubbNedlastning.css';


/** 
AM Denne komponenten lar brukeren laste opp PDF-filer til en klubb.
AI hjelp: API-integrasjon, state management og masse feilsøking.
@param {string} klubbId - ID-en til klubben der PDF-filer skal lastes opp.
@param {function} onUploadSuccess - Callback-funksjon som kjøres etter vellykket opplasting.
*/

export default function PdfKlubbNedlastning({ klubbId, onUploadSuccess }) {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState('');

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const validPdfs = files.filter(file => file.type === 'application/pdf');
    
    if (validPdfs.length !== files.length) {
      setStatus('Error: Only PDF files are allowed');
    } else {
      setStatus('');
    }
    
    setSelectedFiles(validPdfs);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    setStatus('Uploading...');
    
    try {
      const formData = new FormData();
      selectedFiles.forEach(file => formData.append('pdfs', file));
      
      await axios.post(`${BASE_URL}/klubb/${klubbId}/pdf`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setStatus(`${selectedFiles.length} PDF(s) uploaded successfully!`);
      setSelectedFiles([]);
      document.getElementById('pdf-upload').value = '';
      
      if (onUploadSuccess) {
        onUploadSuccess();
      }
    } catch (err) {
      console.error('Upload error:', err);
      setStatus(`Error: ${err.response?.data?.message || err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="pdf-uploader-container">
      <h3>Last opp PDF Filer</h3>
      
      <div className="pdf-upload-section">
        <input
          id="pdf-upload"
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          disabled={isUploading}
          className="pdf-file-input"
          multiple
        />
        <button
          onClick={handleUpload}
          disabled={selectedFiles.length === 0 || isUploading}
          className="pdf-button"
        >
          {isUploading ? 'Uploading...' : `Upload ${selectedFiles.length > 0 ? selectedFiles.length : ''} PDF(s)`}
        </button>
      </div>

      {selectedFiles.length > 0 && (
        <div className="selected-files">
          Selected files: {selectedFiles.map(f => f.name).join(', ')}
        </div>
      )}

      {status && (
        <p className={`pdf-status-message ${
          status.includes('Error') ? 'pdf-status-error' : 'pdf-status-success'
        }`}>
          {status}
        </p>
      )}
    </div>
  );
}