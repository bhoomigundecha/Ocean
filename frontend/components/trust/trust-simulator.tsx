"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, Sparkles } from 'lucide-react';
import InfoCard from '@/components/cards/info-card';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';
import Badge from '@/components/ui/badge';
import TrustGauge from '@/components/charts/trust-gauge';
import { TrustParameter } from '@/types';

interface TrustSimulatorProps {
  parameters: TrustParameter[];
}

export default function TrustSimulator({ parameters }: TrustSimulatorProps) {
  const [inputs, setInputs] = useState({
    trustedDevice: true,
    knownLocation: true,
    vpnConnection: true,
    businessHours: true,
    normalBehavior: 100,
  });

  const [result, setResult] = useState<{
    score: number;
    decision: string;
    reasoning: string;
    breakdown: { name: string; contribution: number }[];
  } | null>(null);

  const calculateTrust = () => {
    let score = 50; // Base score
    const breakdown = [];

    const enabledParams = parameters.filter(p => p.enabled);

    for (const param of enabledParams) {
      let contribution = 0;

      if (param.name === 'Trusted Device' && inputs.trustedDevice) {
        contribution = param.weight;
      } else if (param.name === 'Known Location' && inputs.knownLocation) {
        contribution = param.weight;
      } else if (param.name === 'VPN Connection' && inputs.vpnConnection) {
        contribution = param.weight;
      } else if (param.name === 'Business Hours' && inputs.businessHours) {
        contribution = param.weight;
      } else if (param.name === 'Normal Behavior') {
        contribution = (inputs.normalBehavior / 100) * param.weight;
      }

      if (param.impact === 'positive') {
        score += contribution;
      } else {
        score -= contribution;
      }

      if (contribution > 0) {
        breakdown.push({ name: param.name, contribution });
      }
    }

    score = Math.max(0, Math.min(100, score));

    let decision = '';
    let reasoning = '';

    if (score >= 90) {
      decision = 'Instant Login';
      reasoning = 'Excellent trust score. All security checks passed.';
    } else if (score >= 70) {
      decision = 'Passkey Required';
      reasoning = 'Good trust score. Additional authentication recommended.';
    } else if (score >= 50) {
      decision = 'Passkey + Biometrics';
      reasoning = 'Fair trust score. Strong authentication required.';
    } else {
      decision = 'Access Denied';
      reasoning = 'Poor trust score. Multiple security concerns detected.';
    }

    setResult({ score: Math.round(score), decision, reasoning, breakdown });
  };

  return (
    <InfoCard title="Trust Simulator">
      <div className="space-y-6">
        {/* Inputs */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-text-primary">Trusted Device</label>
            <button
              onClick={() => setInputs({ ...inputs, trustedDevice: !inputs.trustedDevice })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                inputs.trustedDevice ? 'bg-primary' : 'bg-border'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  inputs.trustedDevice ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-text-primary">Known Location</label>
            <button
              onClick={() => setInputs({ ...inputs, knownLocation: !inputs.knownLocation })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                inputs.knownLocation ? 'bg-primary' : 'bg-border'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  inputs.knownLocation ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-text-primary">VPN Connection</label>
            <button
              onClick={() => setInputs({ ...inputs, vpnConnection: !inputs.vpnConnection })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                inputs.vpnConnection ? 'bg-primary' : 'bg-border'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  inputs.vpnConnection ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-text-primary">Business Hours</label>
            <button
              onClick={() => setInputs({ ...inputs, businessHours: !inputs.businessHours })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                inputs.businessHours ? 'bg-primary' : 'bg-border'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  inputs.businessHours ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-text-primary">Normal Behavior</label>
              <span className="text-sm text-text-secondary">{inputs.normalBehavior}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={inputs.normalBehavior}
              onChange={(e) => setInputs({ ...inputs, normalBehavior: parseInt(e.target.value) })}
              className="w-full h-2 bg-border rounded-lg appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #4F8CFF 0%, #4F8CFF ${inputs.normalBehavior}%, #2A3447 ${inputs.normalBehavior}%, #2A3447 100%)`,
              }}
            />
          </div>
        </div>

        {/* Calculate Button */}
        <Button variant="primary" className="w-full" onClick={calculateTrust}>
          <Calculator className="w-4 h-4 mr-2" />
          Calculate Trust Score
        </Button>

        {/* Result */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Trust Gauge */}
            <div className="flex justify-center">
              <TrustGauge score={result.score} size="md" showLabel />
            </div>

            {/* Decision */}
            <div className="bg-background border border-border rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <h4 className="font-semibold text-text-primary">Decision</h4>
              </div>
              <Badge
                variant={
                  result.decision === 'Instant Login'
                    ? 'success'
                    : result.decision === 'Access Denied'
                    ? 'danger'
                    : 'warning'
                }
                size="lg"
              >
                {result.decision}
              </Badge>
              <p className="text-sm text-text-secondary mt-2">{result.reasoning}</p>
            </div>

            {/* Breakdown */}
            <div className="bg-background border border-border rounded-lg p-4">
              <h4 className="font-semibold text-text-primary mb-3">Trust Breakdown</h4>
              <div className="space-y-2">
                {result.breakdown.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <span className="text-text-secondary">{item.name}</span>
                    <span className="text-success font-medium">+{item.contribution.toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </InfoCard>
  );
}
