import React, { useEffect, useState } from 'react';
import { ShieldAlert, Users, MessageSquareQuote } from 'lucide-react';

const CATEGORY_COLORS = {
  normal: 'var(--normal)',
  insult: 'var(--threat)',
  sexual_harassment: '#e91e63',
  religious_hate: '#ff9800',
  threat: '#f44336',
  abuse: '#9c27b0',
};

const ResultsDashboard = ({ resultData }) => {
  const [meterPercentage, setMeterPercentage] = useState(0);

  useEffect(() => {
    if (resultData && resultData.toxicity_score !== undefined) {
      setTimeout(() => {
        setMeterPercentage(resultData.toxicity_score);
      }, 300);
    }
  }, [resultData]);

  if (!resultData) return null;

  // NEW schema: post_url, total_comments, toxicity_score, comments[], offenders[]
  const { post_url, total_comments, toxicity_score, comments = [], offenders = [] } = resultData;

  // Only show non-normal comments in the "detected abusive" table
  const toxicComments = comments.filter(c => c.prediction !== 'normal');

  return (
    <div className="dashboard-grid">
      {/* Sidebar Analytics */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

        {/* Post meta */}
        {post_url && (
          <div className="panel" style={{ padding: '1rem 1.25rem' }}>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Post analyzed</p>
            <a
              href={post_url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: '0.82rem', color: 'var(--primary)', wordBreak: 'break-all' }}
            >
              {post_url}
            </a>
            <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <strong style={{ color: 'var(--text-main)' }}>{total_comments}</strong> comments analysed
            </p>
          </div>
        )}

        {/* Toxicity Meter */}
        <div className="panel">
          <h3 className="panel-title">
            <ShieldAlert size={18} color="var(--threat)" />
            Post Toxicity
          </h3>

          <div className="meter-container">
            <div
              className="meter-circle"
              style={{ '--percentage': `${meterPercentage}%` }}
            >
              <div className="meter-inner">
                <div className="meter-score">{Math.round(meterPercentage)}%</div>
                <div className="meter-label">Toxic</div>
              </div>
            </div>

            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {meterPercentage < 20 && 'This post has a low toxicity level. Most comments are safe.'}
              {meterPercentage >= 20 && meterPercentage < 50 && 'Moderate toxicity detected. Several abusive comments found.'}
              {meterPercentage >= 50 && 'High toxicity level! This post is experiencing significant cyberbullying.'}
            </p>
          </div>
        </div>

        {/* Top Offenders */}
        <div className="panel">
          <h3 className="panel-title">
            <Users size={18} color="var(--primary)" />
            Top Offenders
          </h3>

          {offenders.length > 0 ? (
            <div>
              {offenders.slice(0, 5).map((o, idx) => (
                <div key={idx} className="offender-item">
                  <div className="offender-name">
                    <span style={{ color: 'var(--text-muted)', width: '20px' }}>#{idx + 1}</span>
                    @{o.username}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="offender-count">{o.bullying_count} {o.bullying_count === 1 ? 'offense' : 'offenses'}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {o.types.join(', ').replace(/_/g, ' ')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem 0' }}>
              No offenders detected in the analyzed comments.
            </p>
          )}
        </div>
      </div>

      {/* Main Content – Comments Table */}
      <div className="panel">
        <h3 className="panel-title" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquareQuote size={18} color="var(--secondary)" />
            Detected Abusive Comments
          </div>
          <span style={{ fontSize: '0.85rem', fontWeight: '500', background: '#f0f0f0', padding: '0.2rem 0.6rem', borderRadius: '20px' }}>
            {toxicComments.length} Found
          </span>
        </h3>

        {toxicComments.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Comment</th>
                  <th>Category</th>
                  <th>Confidence</th>
                </tr>
              </thead>
              <tbody>
                {toxicComments.map((tc, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: '600' }}>@{tc.username}</td>
                    <td className="comment-text">"{tc.comment}"</td>
                    <td>
                      <span
                        className={`badge ${tc.prediction}`}
                        style={{ color: CATEGORY_COLORS[tc.prediction] || 'inherit' }}
                      >
                        {tc.prediction.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="confidence">{(tc.confidence * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
            <ShieldAlert size={48} color="var(--normal)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>No abusive comments found!</p>
            <p>The analyzed comments appear to be free of cyberbullying.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsDashboard;
