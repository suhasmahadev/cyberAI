import React, { useState } from 'react';
import { Search, Instagram, AlertCircle } from 'lucide-react';

const PostAnalyzer = ({ onAnalyze, isLoading }) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!url.trim() || !url.includes('instagram.com/')) {
      setError('Please enter a valid Instagram post URL.');
      return;
    }

    onAnalyze(url.trim());
  };

  return (
    <div className="analyzer-card">
      <div className="panel-title">
        <Instagram size={20} color="#e1306c" />
        Analyze Instagram Post
      </div>
      
      <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
        Paste the link to an Instagram post to fetch its comments and run cyberbullying detection.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="url-input-wrapper">
          <input
            type="url"
            className="input"
            placeholder="e.g., https://www.instagram.com/p/C9abcXYZ123/"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            disabled={isLoading}
          />
          <button type="submit" className="btn" disabled={isLoading || !url}>
            {isLoading ? (
              <>Analyzing... <span className="loader" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></span></>
            ) : (
              <>Analyze <Search size={18} /></>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="error-message">
          <AlertCircle size={18} />
          {error}
        </div>
      )}
    </div>
  );
};

export default PostAnalyzer;
