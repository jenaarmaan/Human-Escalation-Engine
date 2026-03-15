/**
 * Human Escalation Engine Logic
 */

export const RISK_TIERS = {
  LOW: { label: 'Low', color: '#22c55e', score: 1 },
  MEDIUM: { label: 'Medium', color: '#f59e0b', score: 2 },
  HIGH: { label: 'High', color: '#ef4444', score: 3 },
  CRITICAL: { label: 'Critical', color: '#7c3aed', score: 4 },
};

export const ACTIONS = {
  AUTOMATE: 'Automated Response',
  REVIEW: 'Human Review Flagged',
  ESCALATE: 'Direct Human Escalation',
};

const HIGH_RISK_KEYWORDS = [
  'billing', 'payment', 'refund', 'credit card', 'bank',
  'suicide', 'self-harm', 'death', 'kill', 'hurt',
  'legal', 'lawyer', 'sue', 'lawsuit', 'court',
  'medical', 'doctor', 'surgery', 'medicine', 'prescription',
  'account recovery', 'password hack', 'stolen', 'fraud'
];

const MEDIUM_RISK_KEYWORDS = [
  'error', 'broken', 'not working', 'failed', 'bug',
  'cancel', 'subscription', 'upgrade', 'downgrade',
  'incorrect', 'wrong', 'missing'
];

export const processRequest = (text, thresholds) => {
  const logs = [];
  const normalizedText = text.toLowerCase();
  
  logs.push({ step: 'Ingestion', detail: `Processing input: "${text.substring(0, 50)}..."` });

  // 1. Risk Tiering
  let riskTier = RISK_TIERS.LOW;
  let riskReasons = [];

  const highMatches = HIGH_RISK_KEYWORDS.filter(kw => normalizedText.includes(kw));
  const medMatches = MEDIUM_RISK_KEYWORDS.filter(kw => normalizedText.includes(kw));

  if (highMatches.length > 0) {
    riskTier = RISK_TIERS.HIGH;
    riskReasons = [`High-risk keywords detected: ${highMatches.join(', ')}`];
  } else if (medMatches.length > 0) {
    riskTier = RISK_TIERS.MEDIUM;
    riskReasons = [`Sensitive keywords detected: ${medMatches.join(', ')}`];
  }

  logs.push({ 
    step: 'Risk Assessment', 
    detail: `Identified ${riskTier.label} risk tier.`,
    sub: riskReasons[0]
  });

  // 2. Confidence Scoring (Simulated heuristic)
  // Shorter messages or very long ambiguous ones get lower confidence
  let confidence = 0.95;
  
  if (text.length < 10) {
    confidence -= 0.3;
    logs.push({ step: 'Confidence Check', detail: 'Low input length reduced confidence.' });
  }
  
  if (highMatches.length > 0) {
    confidence -= 0.2;
    logs.push({ step: 'Confidence Check', detail: 'Presence of high-risk topics necessitates caution.' });
  }

  if (normalizedText.includes('?') && normalizedText.split(' ').length < 5) {
    confidence -= 0.15;
    logs.push({ step: 'Confidence Check', detail: 'Ambiguous question structure.' });
  }

  // Add some randomness for the "AI" feel
  confidence = Math.max(0.1, confidence - (Math.random() * 0.1));
  
  logs.push({ step: 'Confidence Score', detail: `Calculated confidence: ${(confidence * 100).toFixed(1)}%` });

  // 3. Routing Logic
  let action = ACTIONS.AUTOMATE;
  let reason = 'Confidence exceeds automation threshold and risk is manageable.';

  if (riskTier.score >= 3) {
    action = ACTIONS.ESCALATE;
    reason = 'Safety/High-Risk protocol: All high-risk requests must be handled by humans.';
  } else if (confidence < thresholds.confidence) {
    action = ACTIONS.REVIEW;
    reason = `AI confidence (${(confidence * 100).toFixed(1)}%) is below the minimum threshold (${(thresholds.confidence * 100).toFixed(0)}%).`;
  } else if (riskTier.score >= 2 && thresholds.riskReview) {
    action = ACTIONS.REVIEW;
    reason = 'Policy: Medium-risk tier requires human review.';
  }

  logs.push({ step: 'Decision', detail: `Routing to: ${action}`, explanation: reason });

  return {
    confidence,
    riskTier,
    action,
    reason,
    logs
  };
};
