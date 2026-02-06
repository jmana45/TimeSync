import React, { useState } from 'react';
import { Employee } from '../types';
import { Lock, Mail, ShieldCheck, User, UserPlus } from 'lucide-react';

interface LoginProps {
  employees: Employee[];
  onLogin: (employee: Employee) => void;
  onRegister: (newUser: Partial<Employee>) => void;
}

const Login: React.FC<LoginProps> = ({ employees, onLogin, onRegister }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Registration fields
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock authentication
    const user = employees.find(emp => 
      (emp.workEmail.toLowerCase() === email.toLowerCase() || emp.username === email) && 
      (emp.password === password || password === 'password123') // Allow default password for demo
    );

    if (user) {
      onLogin(user);
    } else {
      alert('Invalid credentials. Please check the demo accounts below.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName && username && regEmail && regPassword) {
      onRegister({
        displayName: fullName,
        username: username,
        workEmail: regEmail,
        password: regPassword,
        role: 'Employee', // Default role
        department: 'General' // Default department
      });
      // Switch to login and pre-fill
      setIsSignUp(false);
      setEmail(regEmail);
      setPassword(regPassword);
      alert('Account created successfully! Please sign in.');
    }
  };

  const handleMicrosoftLogin = () => {
    // Simulate Microsoft 365 Login - Default to Demo User
    const demoUser = employees.find(e => e.id === 'emp-001');
    if (demoUser) {
      onLogin(demoUser);
    }
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotEmail) {
      alert(`Password reset link sent to ${forgotEmail} via Outlook.`);
      setIsForgotPassword(false);
      setForgotEmail('');
    }
  };

  if (isForgotPassword) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 animate-in fade-in zoom-in duration-300">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-blue-900">Reset Password</h2>
            <p className="text-slate-500 mt-2">Enter your work email to receive a reset link.</p>
          </div>
          <form onSubmit={handleForgotPasswordSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Work Email</label>
              <div className="relative">
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="you@company.com"
                  required
                />
                <Mail className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md"
            >
              Send Reset Link
            </button>
            <button
              type="button"
              onClick={() => setIsForgotPassword(false)}
              className="w-full text-slate-500 text-sm hover:text-blue-600 transition-colors"
            >
              Back to Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row animate-in fade-in zoom-in duration-300">
        
        {/* Left Side - Form */}
        <div className="p-8 w-full md:w-1/2">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 text-blue-600 mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold text-blue-900">TimeSync</h1>
            <p className="text-slate-500 mt-2">{isSignUp ? 'Create your account' : 'Sign in to manage your time'}</p>
          </div>

          {isSignUp ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="John Doe"
                    required
                  />
                  <User className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="johndoe"
                    required
                  />
                  <User className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <div className="relative">
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="john@company.com"
                    required
                  />
                  <Mail className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="••••••••"
                    required
                  />
                  <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md mt-2"
              >
                Create Account
              </button>
              <div className="text-center mt-4">
                <button
                  type="button"
                  onClick={() => setIsSignUp(false)}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Already have an account? Sign In
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Username / Email</label>
                <div className="relative">
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="demo.user@timesync.com"
                    required
                  />
                  <Mail className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="••••••••"
                    required
                  />
                  <Lock className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
                </div>
                <div className="flex justify-end mt-2">
                  <button
                    type="button"
                    onClick={() => setIsForgotPassword(true)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md"
              >
                Sign In
              </button>

              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-slate-500">Or continue with</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleMicrosoftLogin}
                  className="mt-6 w-full flex items-center justify-center px-4 py-3 border border-slate-300 rounded-lg shadow-sm bg-white text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                >
                  <svg className="h-5 w-5 mr-2" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0 0H10.8245V10.8245H0V0Z" fill="#F25022"/>
                    <path d="M12.1755 0H23V10.8245H12.1755V0Z" fill="#7FBA00"/>
                    <path d="M0 12.1755H10.8245V23H0V12.1755Z" fill="#00A4EF"/>
                    <path d="M12.1755 12.1755H23V23H12.1755V12.1755Z" fill="#FFB900"/>
                  </svg>
                  Microsoft 365
                </button>
              </div>

              <div className="text-center mt-6">
                <button
                  type="button"
                  onClick={() => setIsSignUp(true)}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center w-full"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  New User? Create Account
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Side - Demo Info */}
        <div className="bg-blue-600 w-full md:w-1/2 p-8 text-white flex flex-col justify-center">
          <h3 className="text-2xl font-bold mb-6">Demo Accounts</h3>
          <div className="space-y-4">
            <div className="bg-blue-700/50 p-4 rounded-lg border border-blue-500/30">
              <p className="font-bold text-blue-100">User (Employee)</p>
              <p className="text-sm opacity-80">Username: demo.user@timesync.com</p>
              <p className="text-sm opacity-80">Password: password123</p>
            </div>
            <div className="bg-blue-700/50 p-4 rounded-lg border border-blue-500/30">
              <p className="font-bold text-blue-100">Manager</p>
              <p className="text-sm opacity-80">Username: bob@timesync.com</p>
              <p className="text-sm opacity-80">Password: password123</p>
            </div>
            <div className="bg-blue-700/50 p-4 rounded-lg border border-blue-500/30">
              <p className="font-bold text-blue-100">Admin</p>
              <p className="text-sm opacity-80">Username: charlie@timesync.com</p>
              <p className="text-sm opacity-80">Password: password123</p>
            </div>
          </div>
          <div className="mt-8 text-sm text-blue-200">
            <p>Note: Used balance refreshes automatically on January 1st of each year.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
