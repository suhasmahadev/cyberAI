import React from 'react';
import { ShieldAlert, Bot, AlignLeft } from 'lucide-react';

const CATEGORY_COLORS = {
  normal: 'var(--normal)',
  insult: 'var(--threat)',
  sexual_harassment: '#e91e63',
  religious_hate: '#ff9800',
  threat: '#f44336',
  abuse: '#9c27b0',
};

const MessageResults = ({ resultData }) => {
  if (!resultData) return null;

  const { input_text, classification, ai_analysis } = resultData;
  const isThreat = ai_analysis?.bullying_detected || classification?.label !== 'normal';

  return (
    <div className="dashboard-grid">
      {/* Sidebar Analytics */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

        {/* ML Classification */}
        <div className="panel">
          <h3 className="panel-title">
            <ShieldAlert size={18} color="var(--threat)" />
            Local ML Model
          </h3>
          
          <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>
              Detected Class
            </div>
            <span
              className={`badge ${classification?.label}`}
              style={{
                fontSize: '1.2rem',
                padding: '0.5rem 1.2rem',
                color: CATEGORY_COLORS[classification?.label] || 'inherit'
              }}
            >
              {(classification?.label || 'Unknown').replace(/_/g, ' ')}
            </span>
            
            <div style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Confidence: <strong>{((classification?.confidence || 0) * 100).toFixed(1)}%</strong>
            </div>
          </div>
        </div>

        {/* Input Text Extracted */}
        <div className="panel">
           <h3 className="panel-title">
            <AlignLeft size={18} color="var(--secondary)" />
            Extracted Text
          </h3>
          <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '6px', fontSize: '0.9rem', fontStyle: 'italic', borderLeft: '3px solid #ddd', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            "{input_text}"
          </div>
        </div>

      </div>

      {/* Main Content – Gemini Chatbot Response */}
      <div className="panel" style={{ border: isThreat ? '1px solid #ffcdd2' : '1px solid #c8e6c9' }}>
        <h3 className="panel-title" style={{ justifyContent: 'flex-start', gap: '0.5rem' }}>
          <Bot size={22} color={isThreat ? "var(--threat)" : "var(--normal)"} />
          Gemini AI Analysis
        </h3>

        {/* Bullying Detected Banner */}
        <div style={{ 
          margin: '1rem 0', padding: '1rem', borderRadius: '8px',
          background: isThreat ? '#ffebee' : '#e8f5e9',
          color: isThreat ? '#c62828' : '#2e7d32',
          fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem'
        }}>
          {isThreat ? "🚨 Contextual Bullying/Harassment Detected" : "✅ Message Appears Safe"}
        </div>
        
        {/* Explanation */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>Meaning & Context:</h4>
          <p style={{ color: 'var(--secondary)', lineHeight: '1.6', fontSize: '0.95rem' }}>
            {ai_analysis?.explanation}
          </p>
        </div>

        {/* Recommended Response */}
        <div style={{ background: '#f5f7fa', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e4e7eb' }}>
          <h4 style={{ fontSize: '1rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>Recommended Response:</h4>
          <p style={{ color: 'var(--text-main)', lineHeight: '1.6', fontSize: '0.95rem', margin: 0 }}>
            {ai_analysis?.recommended_response}
          </p>
        </div>

      </div>
    </div>
  );
};

export default MessageResults;
