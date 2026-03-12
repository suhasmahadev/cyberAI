import React, { useState, useRef } from 'react';
import { Search, Image as ImageIcon, Type, AlertCircle, UploadCloud, X } from 'lucide-react';

const MessageAnalyzer = ({ onAnalyze, isLoading }) => {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Validate size (e.g. max 10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB.');
      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setError('');
  };

  const removeFile = () => {
    setFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!text.trim() && !file) {
      setError('Please provide either some text or a screenshot.');
      return;
    }

    const formData = new FormData();
    if (text.trim()) formData.append('text', text.trim());
    if (file) formData.append('image', file);

    onAnalyze(formData);
  };

  return (
    <div className="panel" style={{ marginBottom: '2rem' }}>
      <div className="panel-title">
        <Type size={20} color="var(--primary)" />
        Direct Message / Screenshot Analyzer
      </div>
      
      <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
        Paste an abusive message directly, or upload a screenshot. Our AI will extract the text, analyze the context (including Hinglish & slang), and detect cyberbullying.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        
        {/* Text Input */}
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600 }}>Message Text (Optional)</label>
          <textarea
            className="input"
            rows="4"
            placeholder="Type or paste the message here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isLoading}
            style={{ resize: 'vertical', width: '100%', padding: '0.8rem' }}
          />
        </div>

        {/* File Upload */}
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600 }}>Screenshot Upload (Optional)</label>
          
          {!previewUrl ? (
            <div 
              className="upload-dropzone" 
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: '2px dashed rgba(0,0,0,0.2)',
                borderRadius: '8px',
                padding: '2rem',
                textAlign: 'center',
                cursor: 'pointer',
                background: 'rgba(255,255,255,0.5)',
                transition: 'all 0.2s ease',
              }}
            >
              <UploadCloud size={32} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
              <p style={{ margin: 0, color: 'var(--text-main)', fontWeight: 500 }}>Click to upload screenshot</p>
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>PNG, JPG, JPEG up to 10MB</p>
            </div>
          ) : (
            <div style={{ position: 'relative', display: 'inline-block', border: '1px solid #ddd', borderRadius: '8px', padding: '0.5rem' }}>
              <img src={previewUrl} alt="Preview" style={{ maxHeight: '200px', maxWidth: '100%', borderRadius: '4px' }} />
              <button
                type="button"
                onClick={removeFile}
                style={{
                  position: 'absolute', top: '-10px', right: '-10px',
                  background: 'var(--threat)', color: 'white',
                  border: 'none', borderRadius: '50%', width: '24px', height: '24px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={14} />
              </button>
            </div>
          )}
          <input
            type="file"
            accept="image/png, image/jpeg, image/jpg"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
            disabled={isLoading}
          />
        </div>

        <button 
          type="submit" 
          className="btn btn-glow" 
          disabled={isLoading || (!text.trim() && !file)}
          style={{ alignSelf: 'flex-start', padding: '0.75rem 2rem', marginTop: '0.5rem' }}
        >
          {isLoading ? (
            <>Analyzing AI Context... <span className="loader" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></span></>
          ) : (
            <>Analyze Message <Search size={18} /></>
          )}
        </button>
      </form>

      {error && (
        <div className="error-message" style={{ marginTop: '1rem' }}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}
    </div>
  );
};

export default MessageAnalyzer;
