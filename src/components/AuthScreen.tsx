import React, { useState } from 'react';
import { Shield, Eye, EyeOff, Loader2, Gamepad2, Sparkles, Terminal } from 'lucide-react';
import { PlanType, UserProfile } from '../types';

interface AuthScreenProps {
  onAuthSuccess: (user: UserProfile) => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Dev mode log to show SQL / PHP connection simulation
  const [showDevLog, setShowDevLog] = useState(false);
  const [devLogs, setDevLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    setDevLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 10));
  };

  const handleValidateEmail = (emailStr: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    const identity = isLogin ? email || username : email;

    addLog(`POST payload initiated -> ${isLogin ? 'login.php' : 'register.php'}`);
    addLog(`Params: ${JSON.stringify({ username, email, identity, password: '*'.repeat(password.length) })}`);

    setTimeout(() => {
      // Basic validations
      if (isLogin) {
        if (!identity || !password) {
          setErrorMsg('Please specify your credentials.');
          setLoading(false);
          addLog('RESPONSE: HTTP 400 - Missing Credentials');
          return;
        }

        // Simulate login success
        if (password.length < 5) {
          setErrorMsg('Invalid password or credentials format.');
          setLoading(false);
          addLog('RESPONSE: HTTP 401 - Unauthorized');
          return;
        }

        // Generate profile
        const fetchedUser: UserProfile = {
          id: Math.floor(Math.random() * 9000) + 1000,
          username: identity.includes('@') ? identity.split('@')[0] : identity,
          email: identity.includes('@') ? identity : `${identity}@nexusgrid.gg`,
          plan: PlanType.FREE,
          premium_until: null,
          balance: 850, // Starting Credits
          level: 24,
          xp: 450,
          maxXp: 1000,
          rank: 'Gold Vanguard',
          avatarId: 'avatar_ronin',
        };

        setSuccessMsg('Successfully Authenticated! Loading Command Center...');
        addLog('RESPONSE: HTTP 200 - OK (Session Established)');
        
        setTimeout(() => {
          onAuthSuccess(fetchedUser);
        }, 1500);

      } else {
        // Register simulation
        if (!username || !email || !password) {
          setErrorMsg('All registration fields are required.');
          setLoading(false);
          addLog('RESPONSE: HTTP 400 - Parameter Missing');
          return;
        }

        if (!handleValidateEmail(email)) {
          setErrorMsg('Invalid registration email format.');
          setLoading(false);
          addLog('RESPONSE: HTTP 400 - Invalid Email Match');
          return;
        }

        if (username.length < 3) {
          setErrorMsg('Username must be at least 3 characters.');
          setLoading(false);
          addLog('RESPONSE: HTTP 400 - Username too short');
          return;
        }

        if (password.length < 8) {
          setErrorMsg('Secure password requirements not met (Minimum 8 chars required).');
          setLoading(false);
          addLog('RESPONSE: HTTP 400 - Insufficient password complexity');
          return;
        }

        // Mock Register Success
        const newUser: UserProfile = {
          id: Math.floor(Math.random() * 9000) + 1000,
          username: username,
          email: email,
          plan: PlanType.FREE,
          premium_until: null,
          balance: 0, // Starts at 0 credits for new players
          level: 1,
          xp: 0,
          maxXp: 100,
          rank: 'Bronze Operative',
          avatarId: 'avatar_valkyrie',
        };

        addLog('MYSQL QUERY: INSERT INTO users ...');
        addLog('CRYPT: Generated BCRYPT-12 hash...');
        addLog('RESPONSE: HTTP 201 - Created (User Registered)');
        setSuccessMsg('Player established! Redirecting to setup...');

        setTimeout(() => {
          setIsLogin(true);
          setLoading(false);
          setUsername('');
          setEmail('');
          setPassword('');
          // Auto log them in
          onAuthSuccess(newUser);
        }, 1800);
      }
    }, 1200);
  };

  return (
    <div id="auth-screen-container" className="flex flex-col items-center justify-center min-h-[85vh] py-8 px-4 relative z-10 transition-all duration-300">
      
      {/* Visual background ambient gradient blocks */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-neon-purple/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-neon-cyan/5 blur-[90px] pointer-events-none"></div>

      {/* Main card */}
      <div className="w-full max-w-md bg-gaming-card/95 border border-gaming-border rounded-xl box-glow-cyan overflow-hidden backdrop-blur-md">
        
        {/* Banner/Header with glowing elements */}
        <div className="px-6 pt-8 pb-4 text-center bg-gradient-to-b from-gaming-border/30 to-transparent relative border-b border-gaming-border/40">
          <div className="inline-flex items-center justify-center p-3 rounded-xl bg-neon-cyan/10 border border-neon-cyan/20 mb-4 animate-pulse">
            <Gamepad2 className="w-8 h-8 text-neon-cyan" />
          </div>
          
          <h1 className="font-display text-2xl font-bold tracking-wider text-slate-100 uppercase">
            Nexus <span className="text-neon-cyan glow-cyan">Launcher</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono tracking-tight mt-1">
            REGIONAL PROD GATEWAY v1.4.2
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex border-b border-gaming-border/60">
          <button
            id="login-tab-btn"
            type="button"
            onClick={() => {
              setIsLogin(true);
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-3 text-center font-display text-sm font-semibold tracking-wider uppercase transition-all duration-200 ${
              isLogin 
                ? 'text-neon-cyan border-b-2 border-neon-cyan bg-neon-cyan/5' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            Sign In
          </button>
          
          <button
            id="register-tab-btn"
            type="button"
            onClick={() => {
              setIsLogin(false);
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-3 text-center font-display text-sm font-semibold tracking-wider uppercase transition-all duration-200 ${
              !isLogin 
                ? 'text-neon-cyan border-b-2 border-neon-cyan bg-neon-cyan/5' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            Create Agent
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Email / Username field */}
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1">
              {isLogin ? 'Command ID (Username or Email)' : 'Username'}
            </label>
            <div className="relative">
              <input
                id="username-or-email-input"
                type="text"
                value={isLogin ? email || username : username}
                onChange={(e) => {
                  if (isLogin) {
                    setEmail(e.target.value);
                    setUsername(e.target.value);
                  } else {
                    setUsername(e.target.value);
                  }
                }}
                className="w-full bg-black/40 border border-gaming-border text-slate-200 rounded-lg py-2.5 pl-3 pr-10 text-sm focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan font-mono transition-all duration-150"
                placeholder={isLogin ? "e.g., ronin42" : "e.g., valkyrie_nine"}
                required
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-slate-500 text-xs font-mono">UID</span>
              </div>
            </div>
          </div>

          {/* Email Field - Registration only */}
          {!isLogin && (
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1">
                E-mail Address
              </label>
              <div className="relative">
                <input
                  id="email-register-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/40 border border-gaming-border text-slate-200 rounded-lg py-2.5 pl-3 pr-10 text-sm focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan font-mono transition-all duration-150"
                  placeholder="name@server.com"
                  required
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <span className="text-slate-500 text-xs">@</span>
                </div>
              </div>
            </div>
          )}

          {/* Password field */}
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1">
              Security Keycode (Password)
            </label>
            <div className="relative">
              <input
                id="password-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/40 border border-gaming-border text-slate-200 rounded-lg py-2.5 pl-3 pr-10 text-sm focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan font-mono transition-all duration-150"
                placeholder="••••••••"
                required
              />
              <button
                id="toggle-pass-visibility-btn"
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {!isLogin && (
              <p className="text-[10px] text-slate-400 mt-1 font-mono">
                Must be at least 8 characters. Uses BCRYPT-12.
              </p>
            )}
          </div>

          {/* Alerts / feedback */}
          {errorMsg && (
            <div id="auth-error" className="p-3 bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-lg flex items-center gap-2 font-mono">
              <Shield className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div id="auth-success" className="p-3 bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs rounded-lg flex items-center gap-2 font-mono">
              <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Action Trigger button */}
          <button
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 bg-gradient-to-r from-neon-cyan to-neon-purple text-black font-display font-bold uppercase tracking-widest text-sm rounded-lg hover:brightness-110 active:brightness-95 transition-all duration-150 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-black" />
                Connecting Server...
              </>
            ) : isLogin ? (
              'Deploy Command Mode'
            ) : (
              'Initiate New Operative'
            )}
          </button>
        </form>

        {/* Demo instructions overlay footer */}
        <div className="bg-black/40 px-6 py-4 border-t border-gaming-border/40 text-center text-xs text-slate-400 font-mono">
          <p>Mock User Accounts Pre-loaded.</p>
          <p className="text-slate-500 text-[10px] mt-1">
            Type username/password of 5+ letters to unlock the gaming base.
          </p>
        </div>
      </div>

      {/* Database & PHP diagnostics stream console */}
      <div className="mt-8 w-full max-w-md">
        <button
          id="toggle-dev-diagnostics-btn"
          type="button"
          onClick={() => setShowDevLog(!showDevLog)}
          className="text-slate-500 hover:text-neon-purple text-xs font-mono flex items-center gap-2 mx-auto transition-all"
        >
          <Terminal className="w-3.5 h-3.5" />
          {showDevLog ? 'Hidden PHP/MySQL Telemetry' : 'Show DB/PHP Handshake Streams'}
        </button>

        {showDevLog && (
          <div className="mt-2 p-3 bg-black border border-gaming-border rounded-lg max-h-48 overflow-y-auto font-mono text-[10px] text-slate-400 space-y-1">
            <div className="text-[#39ff14]/70 border-b border-gaming-border pb-1 mb-1">
              // SECURE TRANSLATION LOG stream
            </div>
            {devLogs.length === 0 ? (
              <span className="text-slate-600 block">Waiting on first database packet exchange...</span>
            ) : (
              devLogs.map((log, idx) => <span key={idx} className="block">{log}</span>)
            )}
          </div>
        )}
      </div>
    </div>
  );
}
