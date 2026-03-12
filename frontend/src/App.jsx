import React, { useState } from 'react';
import './index.css';

import Login from './components/Login.jsx';
import PostAnalyzer from './components/PostAnalyzer.jsx';
import ResultsDashboard from './components/ResultsDashboard.jsx';
import MessageAnalyzer from './components/MessageAnalyzer.jsx';
import MessageResults from './components/MessageResults.jsx';
import FloatingLines from './components/FloatingLines.jsx';
import { analyzePost, analyzeMessage } from './services/api';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [activeTab, setActiveTab] = useState('message'); // 'message' or 'instagram'

  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [apiError, setApiError] = useState(null);

  const handleLogin = (username) => {
    setUser(username);
    setIsAuthenticated(true);
    setShowLoginModal(false);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    setAnalysisResult(null);
    setApiError(null);
    setActiveTab('message');
    setShowLoginModal(false);
  };

  // Switch tabs
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setApiError(null);
    setAnalysisResult(null);
  };

  // For Instagram Post Flow
  const handleAnalyzePost = async (url) => {
    setIsLoading(true);
    setApiError(null);
    setAnalysisResult(null);
    try {
      const data = await analyzePost(url);
      setAnalysisResult(data);
    } catch (error) {
      setApiError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // For Direct Message / Screenshot flow
  const handleAnalyzeMessage = async (formData) => {
    setIsLoading(true);
    setApiError(null);
    setAnalysisResult(null);
    try {
      const data = await analyzeMessage(formData);
      setAnalysisResult(data);
    } catch (error) {
      setApiError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="landing-container">
        <div className="landing-background">
          <FloatingLines
            linesGradient={['#8a3ffc', '#0f62fe', '#e947f5']}
            parallax={true}
          />
        </div>
        
        <div className="landing-content">
          <nav className="glass-nav">
            <h1 className="glass-nav-logo">CyberAI</h1>
            <button className="btn btn-glow" style={{ width: 'auto' }} onClick={() => setShowLoginModal(true)}>
              Login
            </button>
          </nav>
          
          <main className="hero-section">
            <div className="glass-card hero-card">
              <h2 className="hero-title">CyberAI</h2>
              <p className="hero-subtitle">
                AI-powered cyberbullying detection for social media.
                Protect your community with real-time, context-aware intelligence.
              </p>
              <button 
                className="btn btn-glow" 
                style={{ padding: '1rem 3rem', fontSize: '1.2rem', width: 'auto' }}
                onClick={() => setShowLoginModal(true)}
              >
                Get Started
              </button>
            </div>
          </main>
        </div>

        {showLoginModal && (
          <div 
            className="auth-overlay" 
            onClick={(e) => {
              if (e.target.className === 'auth-overlay') {
                setShowLoginModal(false);
              }
            }}
          >
            <Login onLogin={handleLogin} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="glass-nav-logo" style={{ fontSize: '2rem', margin: 0, paddingBottom: '0.2rem' }}>CyberAI <span style={{fontSize: '1.2rem', color: 'var(--text-muted)'}}>| Panel</span></h1>
          <p className="header-subtitle" style={{ fontSize: '0.95rem', marginTop: '0.2rem' }}>
            Welcome back, <span style={{ fontWeight: 600, color: 'var(--primary)' }}>@{user}</span>
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="btn"
          style={{ width: 'auto', background: 'rgba(255, 255, 255, 0.5)', color: 'var(--text-main)', border: '1px solid rgba(0,0,0,0.1)', padding: '0.6rem 1.2rem', backdropFilter: 'blur(4px)' }}
        >
          Logout
        </button>
      </header>

      <main style={{ flex: 1 }}>
        <div className="tabs" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <button 
            className={`btn ${activeTab === 'message' ? 'btn-glow' : ''}`}
            style={{ 
              width: 'auto', 
              background: activeTab === 'message' ? '' : 'rgba(255,255,255,0.5)',
              border: '1px solid rgba(0,0,0,0.1)',
              color: activeTab === 'message' ? 'white' : 'var(--text-muted)',
              backdropFilter: activeTab === 'message' ? 'none' : 'blur(4px)'
            }}
            onClick={() => handleTabChange('message')}
          >
            Direct Message / Screenshot
          </button>
          <button 
            className={`btn ${activeTab === 'instagram' ? 'btn-glow' : ''}`}
            style={{ 
              width: 'auto', 
              background: activeTab === 'instagram' ? '' : 'rgba(255,255,255,0.5)',
              border: '1px solid rgba(0,0,0,0.1)',
              color: activeTab === 'instagram' ? 'white' : 'var(--text-muted)',
              backdropFilter: activeTab === 'instagram' ? 'none' : 'blur(4px)'
            }}
            onClick={() => handleTabChange('instagram')}
          >
            Instagram URL
          </button>
        </div>

        {activeTab === 'message' ? (
          <>
            <MessageAnalyzer onAnalyze={handleAnalyzeMessage} isLoading={isLoading} />
            {apiError && (
              <div className="error-message" style={{ marginBottom: '1.5rem' }}>
                <span style={{ fontWeight: 600 }}>Error:</span> {apiError}
              </div>
            )}
            {analysisResult && <MessageResults resultData={analysisResult} />}
          </>
        ) : (
          <>
            <PostAnalyzer onAnalyze={handleAnalyzePost} isLoading={isLoading} />
            {apiError && (
              <div className="error-message" style={{ marginBottom: '1.5rem' }}>
                <span style={{ fontWeight: 600 }}>Error:</span> {apiError}
              </div>
            )}
            {analysisResult && <ResultsDashboard resultData={analysisResult} />}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
