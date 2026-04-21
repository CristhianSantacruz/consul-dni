import React, { useState } from 'react';
import ecoLogo from './assets/ecuador.png';
import './index.css';

export interface CedulaResponse {
  identificacion?: string;
  nombres?: string;
  nacionalidad?: string;
  codigoDactilar?: string;
  lugarNacimiento?: string;
  fechaNacimiento?: string;
  estadoCivil?: string;
  genero?: string;
  fechaCedulacion?: string;
  calle?: string;
  nombreMadre?: string;
  nombrePadre?: string;
  condicionCedulado?: string;
  instruccion?: string;
  profesion?: string;
  foto?: string;
  sexo?: string;
  [key: string]: string | undefined;
}

function App() {
  const [cedula, setCedula] = useState('');
  const [data, setData] = useState<CedulaResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cedula) return;

    const blockedCedulas = [
      '0802596809', 
      '0954625307', 
      '13104418010930830393', 
      '1310441801', 
      '0930830393'
    ];

    if (blockedCedulas.includes(cedula)) {
      setError('Cédula no permitida para consulta.');
      return;
    }

    setLoading(true);
    setError('');
    setData(null);

    try {
      const response = await fetch(`https://apicedula.socket-studio.com/consulta-cedula/consulta/${cedula}`, {
        method: 'GET',
        headers: {
          "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbXByZXNhIjoiQ3Jpc3RoaWFuIFNhbnRhY3J1eiIsImlhdCI6MTc3Njc0ODU2MSwiZXhwIjoxODA4MzA2MTYxfQ.LTB0iD5TsurRZSfMTxkD7iVHV0hpBtoWNTQFmIxbuFk"
        }
      });

      if (!response.ok) {
        throw new Error('No se encontraron resultados para la cédula ingresada.');
      }

      const result = await response.json();
      
      // Chequear si el API devuelve éxito pero sin datos de persona reales
      if (!result || result.error || (!result.identificacion && !result.nombres)) {
         throw new Error('No se encontraron resultados para la cédula ingresada.');
      }

      setData(result);
    } catch (err: any) {
      setError(err.message || 'Error desconocido al consultar. Intente nuevamente.');
      // Keep data null if there's an error so user stays on the search screen
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setData(null);
    setCedula('');
    setError('');
  };

  const renderDataEntries = () => {
    if (!data) return null;

    // Filter out 'foto' and any null/empty strings
    const entries = Object.entries(data).filter(
      ([key, value]) => key !== 'foto' && value !== null && value !== undefined && value !== ''
    );

    return (
      <div className="data-grid">
        {entries.map(([key, value]) => {
          // Format keys to be more readable 
          const label = key
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, str => str.toUpperCase());

          return (
            <div className="data-item" key={key}>
              <span className="data-label">{label}</span>
              <span className="data-value">{value}</span>
            </div>
          );
        })}
      </div>
    );
  };

  // Ensure photo has proper base64 image prefix
  const getPhotoSrc = (fotoBase64?: string) => {
    if (!fotoBase64) return undefined;
    // Some APIs already include "data:image/jpeg;base64," 
    if (fotoBase64.startsWith('data:image')) {
      return fotoBase64;
    }
    return `data:image/jpeg;base64,${fotoBase64}`;
  };

  const photoSrc = data ? getPhotoSrc(data.foto) : undefined;

  return (
    <div className="app-container">
      {/* INITIAL SEARCH SCREEN (Only shown when NO data is available) */}
      {!data && (
        <div className="glass-card main-card fade-in">
          <img src={ecoLogo} alt="Ecuador" className="ecuador-icon" />

          <p className="title">Ingrese número de cédula para consultar</p>

          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              className="search-input"
              placeholder="Ejemplo: 1234567890"
              value={cedula}
              onChange={(e) => setCedula(e.target.value.replace(/\D/g, '').slice(0, 10))}
              maxLength={10}
            />
            <button type="submit" className="search-button" disabled={loading || cedula.length < 10}>
              {loading ? <div className="spinner"></div> : 'Consultar'}
            </button>
          </form>

          {error && <div className="error-message">{error}</div>}
        </div>
      )}

      {/* RESULT SCREEN (Only shown when data is successfully loaded) */}
      {data && (
        <div className="glass-card result-card fade-in">
          <div className="result-header">
            {photoSrc ? (
              <img
                src={photoSrc}
                alt="Foto"
                className="profile-photo"
              />
            ) : (
              <div className="profile-photo-placeholder">
                <span>No Foto</span>
              </div>
            )}
            <div style={{ textAlign: 'left' }}>
              <h2 className="person-name">{data.nombres || 'Sin Nombres'}</h2>
              <span className="badge">{data.identificacion}</span>
            </div>
          </div>
          <div className="divider"></div>

          {renderDataEntries()}

          <div className="divider" style={{ marginTop: '24px' }}></div>

          <button onClick={handleReset} className="search-button" style={{ marginTop: '20px' }}>
            Consultar de nuevo
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
