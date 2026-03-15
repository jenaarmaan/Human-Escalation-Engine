import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  User, 
  Bot, 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  ChevronRight,
  MessageSquare,
  History,
  Settings,
  Cpu
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { processRequest, RISK_TIERS, ACTIONS } from './engine';
import './App.css';

function App() {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [thresholds, setThresholds] = useState({
    confidence: 0.7,
    riskReview: true
  });
  const [history, setHistory] = useState([]);
  
  const scrollRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    setIsProcessing(true);
    setResult(null);

    // Simulate thinking delay
    setTimeout(() => {
      const output = processRequest(input, thresholds);
      setResult(output);
      setIsProcessing(false);
      setHistory(prev => [{ input, ...output }, ...prev].slice(0, 10));
    }, 1500);
  };

  const clearHistory = () => setHistory([]);

  return (
    <div className="app-container">
      {/* Sidebar / Settings */}
      <aside className="sidebar glass-card">
        <div className="logo">
          <Shield className="logo-icon" size={24} />
          <span>SentryFlow AI</span>
        </div>
        
        <nav className="sidebar-nav">
          <div className="nav-group">
            <label>ENGINE THRESHOLDS</label>
            <div className="setting-item">
              <div className="setting-header">
                <span>Confidence Min</span>
                <span>{Math.round(thresholds.confidence * 100)}%</span>
              </div>
              <input 
                type="range" 
                min="0.1" 
                max="0.9" 
                step="0.05" 
                value={thresholds.confidence}
                onChange={(e) => setThresholds({...thresholds, confidence: parseFloat(e.target.value)})}
              />
            </div>
            <div className="setting-item toggle">
              <span>Review Medium Risk</span>
              <input 
                type="checkbox" 
                checked={thresholds.riskReview}
                onChange={(e) => setThresholds({...thresholds, riskReview: e.target.checked})}
              />
            </div>
          </div>

          <div className="nav-group history-group">
            <div className="group-header">
              <label><History size={14} /> RECENT LOGS</label>
              <button className="text-btn" onClick={clearHistory}>Clear</button>
            </div>
            <div className="history-list">
              {history.length === 0 && <p className="empty-text">No recent escalations</p>}
              {history.map((item, idx) => (
                <div key={idx} className="history-item" onClick={() => { setInput(item.input); setResult(item); }}>
                  <div className="history-status" style={{ backgroundColor: item.riskTier.color }}></div>
                  <span className="history-query">{item.input}</span>
                  <span className="history-action">{item.action.split(' ')[0]}</span>
                </div>
              ))}
            </div>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="status-indicator">
            <div className="pulse"></div>
            <span>Engine Online</span>
          </div>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="main-content">
        <header className="main-header">
          <div className="header-title">
            <h1>Human Escalation Engine</h1>
            <p>Structured automation-to-human deferral system</p>
          </div>
          <div className="header-info">
            <div className="info-chip">
              <Activity size={16} />
              <span>Real-time Router</span>
            </div>
          </div>
        </header>

        <div className="content-grid">
          {/* Input Section */}
          <section className="input-section glass-card">
            <form onSubmit={handleSubmit}>
              <div className="input-wrapper">
                <MessageSquare className="input-icon" />
                <textarea 
                  placeholder="Paste customer message or AI output here..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                />
              </div>
              <div className="input-footer">
                <p className="hint">Press Enter to calculate routing</p>
                <button 
                  type="submit" 
                  className={`btn btn-primary ${isProcessing ? 'loading' : ''}`}
                  disabled={isProcessing || !input.trim()}
                >
                  {isProcessing ? 'Analyzing Pipeline...' : 'Run Engine'}
                  <ChevronRight size={18} />
                </button>
              </div>
            </form>

            <div className="examples-section">
              <label>EXAMPLES</label>
              <div className="example-chips">
                {[
                  "I want a refund for my stolen credit card.",
                  "How do I change my profile picture?",
                  "The server is returning a 500 error consistently.",
                  "I'm going to sue you for this delay.",
                  "Can you help me with a medical emergency?"
                ].map((ex, i) => (
                  <button key={i} className="example-chip" onClick={() => setInput(ex)}>
                    {ex.substring(0, 30)}...
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Visualization Section */}
          <section className="viz-section">
            <AnimatePresence mode="wait">
              {!result && !isProcessing && (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="empty-state glass-card"
                >
                  <Cpu size={48} className="empty-icon" />
                  <h3>Awaiting Input</h3>
                  <p>Submit a request to see the decision-making process</p>
                </motion.div>
              )}

              {isProcessing && (
                <motion.div 
                  key="processing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="processing-state"
                >
                  <div className="scanner"></div>
                  <div className="processing-steps">
                    <p>Categorizing Risk Tiers...</p>
                    <p>Calculating Confidence Matrix...</p>
                    <p>Applying Routing Policies...</p>
                  </div>
                </motion.div>
              )}

              {result && !isProcessing && (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="result-container"
                >
                  {/* Decision Overview */}
                  <div className="decision-banner glass-card" style={{ borderColor: result.action === ACTIONS.ESCALATE ? 'var(--danger)' : result.action === ACTIONS.REVIEW ? 'var(--warning)' : 'var(--success)' }}>
                    <div className="decision-header">
                      {result.action === ACTIONS.ESCALATE ? <AlertTriangle className="text-danger" /> : 
                       result.action === ACTIONS.REVIEW ? <Search className="text-warning" /> : 
                       <CheckCircle2 className="text-success" />}
                      <h2>{result.action}</h2>
                    </div>
                    <p className="decision-reason">{result.reason}</p>
                  </div>

                  <div className="stats-grid">
                    <div className="stat-card glass-card">
                      <label>Confidence Score</label>
                      <div className="gauge-container">
                        <div className="gauge">
                          <div 
                            className="gauge-fill" 
                            style={{ 
                              width: `${result.confidence * 100}%`,
                              backgroundColor: result.confidence > 0.8 ? 'var(--success)' : result.confidence > 0.5 ? 'var(--warning)' : 'var(--danger)'
                            }}
                          ></div>
                        </div>
                        <span className="gauge-value">{Math.round(result.confidence * 100)}%</span>
                      </div>
                    </div>

                    <div className="stat-card glass-card">
                      <label>Risk Tier</label>
                      <div className="risk-display">
                        <span className="risk-badge" style={{ backgroundColor: result.riskTier.color }}>
                          {result.riskTier.label}
                        </span>
                        <span className="risk-score">Level {result.riskTier.score}/4</span>
                      </div>
                    </div>
                  </div>

                  {/* Log Section */}
                  <div className="log-panel glass-card">
                    <div className="log-header">
                      <h3><Activity size={18} /> Escalation Explanation Log</h3>
                    </div>
                    <div className="log-body">
                      {result.logs.map((log, idx) => (
                        <div key={idx} className="log-entry">
                          <div className="log-step">
                            <span className="step-num">{idx + 1}</span>
                            <span className="step-tag">{log.step}</span>
                          </div>
                          <div className="log-content">
                            <p className="log-detail">{log.detail}</p>
                            {log.sub && <p className="log-sub">{log.sub}</p>}
                            {log.explanation && <p className="log-explanation">{log.explanation}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
