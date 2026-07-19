"use client";

import { motion } from 'framer-motion';
import { CircuitBoard, Mail, Fingerprint, Shield, Lock, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Input from '@/components/ui/input';
import Button from '@/components/ui/button';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';
import { startAuthentication } from '@simplewebauthn/browser';

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated } = useAuth();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // For demo: just log in with email as username
      login('demo-token', email);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
      setIsLoading(false);
    }
  };

  const handlePasskeyLogin = async () => {
    setIsLoading(true);
    setError('');

    try {
      if (!email) {
        setError('Please enter your email first');
        setIsLoading(false);
        return;
      }

      // Get authentication options from backend
      const options = await apiClient.loginPasskeyOptions(email);
      
      // Start WebAuthn authentication
      const authResponse = await startAuthentication(options);
      
      // Verify with backend
      const result = await apiClient.loginPasskeyVerify(email, authResponse);
      
      if (result.verified && result.token) {
        login(result.token, email);
        router.push('/dashboard');
      } else {
        setError('Passkey verification failed');
        setIsLoading(false);
      }
    } catch (err: any) {
      console.error('Passkey login error:', err);
      setError(err.message || 'Passkey login failed. Using demo mode...');
      // Fallback to demo login
      setTimeout(() => {
        login('demo-token', email || 'demo@oceanbank.com');
        router.push('/dashboard');
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center shadow-glow">
              <CircuitBoard className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-text-primary">OCEAN BANK</h1>
              <p className="text-sm text-text-secondary">Banking Trust Platform</p>
            </div>
          </div>

          {/* Card */}
          <div className="bg-card border border-border rounded-lg p-8 shadow-soft">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-text-primary mb-2">Welcome back</h2>
              <p className="text-text-secondary">Sign in to your account to continue</p>
            </div>

            {error && (
              <div className="mb-4 bg-danger/10 border border-danger/30 rounded-lg p-3">
                <p className="text-sm text-danger">{error}</p>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Email address
                </label>
                <Input
                  type="email"
                  placeholder="you@oceanbank.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
                <Mail className="w-4 h-4 mr-2" />
                Continue with Email
              </Button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-text-secondary">Or</span>
              </div>
            </div>

            <Button
              variant="secondary"
              className="w-full"
              onClick={handlePasskeyLogin}
              isLoading={isLoading}
            >
              <Fingerprint className="w-4 h-4 mr-2" />
              Continue with Passkey
            </Button>

            <p className="text-xs text-text-secondary text-center mt-6">
              Powered by Guardian AI · Enterprise Grade Security
            </p>
          </div>

          {/* Features */}
          <div className="mt-8 grid grid-cols-3 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-center"
            >
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <p className="text-xs text-text-secondary">Zero Trust</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-center"
            >
              <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Lock className="w-5 h-5 text-success" />
              </div>
              <p className="text-xs text-text-secondary">Encrypted</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-center"
            >
              <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Zap className="w-5 h-5 text-warning" />
              </div>
              <p className="text-xs text-text-secondary">Real-time</p>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Illustration */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary/10 via-background to-background items-center justify-center p-8 relative overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="relative z-10"
        >
          <div className="w-96 h-96 relative">
            {/* Animated circles */}
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute inset-0 border border-primary/20 rounded-full"
                style={{
                  width: `${100 - i * 25}%`,
                  height: `${100 - i * 25}%`,
                  top: `${i * 12.5}%`,
                  left: `${i * 12.5}%`,
                }}
                animate={{
                  rotate: 360,
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 20 + i * 5,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
            ))}
            
            {/* Center icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, 180, 360],
                }}
                transition={{
                  duration: 10,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="w-32 h-32 bg-primary/20 rounded-full flex items-center justify-center backdrop-blur-sm"
              >
                <Shield className="w-16 h-16 text-primary" />
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-primary/30 rounded-full"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
              }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1, 0],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>

        {/* Text overlay */}
        <div className="absolute bottom-12 left-12 right-12 z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className="text-3xl font-bold text-text-primary mb-4">
              Trust-based authorization at scale
            </h3>
            <p className="text-text-secondary text-lg">
              Every login decision powered by real-time trust calculation.
              Secure your enterprise with adaptive access control.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
