import React, { useState, useEffect } from 'react';
import { Rocket, Mail, Lock, User, UserPlus, LogIn, Eye, EyeOff } from 'lucide-react';

/**
 * AuthScreens component - Handles login and registration forms
 */
export default function AuthScreens({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaError, setCaptchaError] = useState(false);

  const generateCaptcha = () => {
    const n1 = Math.floor(Math.random() * 9) + 1; // 1 to 9
    const n2 = Math.floor(Math.random() * 9) + 1; // 1 to 9
    setNum1(n1);
    setNum2(n2);
    setCaptchaAnswer('');
    setCaptchaError(false);
  };

  useEffect(() => {
    generateCaptcha();
  }, [isLogin]);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Field-specific validation error states
  const [usernameError, setUsernameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Retrieve stored users from localStorage
  const getStoredUsers = () => {
    const users = localStorage.getItem('pyquest_users');
    let parsedUsers = users ? JSON.parse(users) : [];
    
    // Seed default admin user if it doesn't exist yet, or update its email to admin@gmail.com
    const adminIdx = parsedUsers.findIndex(u => u.username.toLowerCase() === 'admin');
    if (adminIdx === -1) {
      const adminUser = {
        id: 'admin-default',
        username: 'admin',
        email: 'admin@gmail.com',
        password: '12345',
        avatar: null,
        completedMissions: []
      };
      parsedUsers.push(adminUser);
      localStorage.setItem('pyquest_users', JSON.stringify(parsedUsers));
    } else if (parsedUsers[adminIdx].email !== 'admin@gmail.com') {
      parsedUsers[adminIdx].email = 'admin@gmail.com';
      localStorage.setItem('pyquest_users', JSON.stringify(parsedUsers));
    }
    return parsedUsers;
  };

  // Save users to localStorage
  const saveStoredUsers = (users) => {
    localStorage.setItem('pyquest_users', JSON.stringify(users));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setUsernameError(false);
    setEmailError(false);
    setPasswordError(false);
    setCaptchaError(false);

    // Captcha validation check
    if (parseInt(captchaAnswer, 10) !== (num1 + num2)) {
      setErrorMsg('El código de verificación (captcha) es incorrecto. Intenta de nuevo.');
      setCaptchaError(true);
      generateCaptcha();
      return;
    }

    // Empty fields check
    if (!isLogin && (!username || !email || !password)) {
      setErrorMsg('Por favor, completa todos los campos.');
      if (!username) setUsernameError(true);
      if (!email) setEmailError(true);
      if (!password) setPasswordError(true);
      return;
    }

    if (isLogin && (!email || !password)) {
      setErrorMsg('Por favor, ingresa tu correo y contraseña.');
      if (!email) setEmailError(true);
      if (!password) setPasswordError(true);
      return;
    }

    const users = getStoredUsers();

    if (isLogin) {
      // LOGIN LOGIC - Allows logging in by email or username
      const user = users.find(u => 
        (u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === email.toLowerCase()) && 
        u.password === password
      );
      if (user) {
        setSuccessMsg('¡Inicio de sesión exitoso!');
        localStorage.setItem('pyquest_session', JSON.stringify(user));
        setTimeout(() => {
          onAuthSuccess(user);
        }, 800);
      } else {
        setErrorMsg('Correo o contraseña incorrectos.');
        setEmailError(true);
        setPasswordError(true);
      }
    } else {
      // REGISTRATION LOGIC
      const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
      const usernameExists = users.some(u => u.username.toLowerCase() === username.toLowerCase());

      if (emailExists) {
        setErrorMsg('El correo electrónico ya está registrado.');
        setEmailError(true);
        return;
      }

      if (usernameExists) {
        setErrorMsg('El nombre de usuario ya está en uso.');
        setUsernameError(true);
        return;
      }

      // Create new user
      const newUser = {
        id: Date.now().toString(),
        username,
        email,
        password,
        avatar: null,
        completedMissions: []
      };

      users.push(newUser);
      saveStoredUsers(users);

      setSuccessMsg('¡Usuario registrado con éxito! Iniciando sesión...');
      localStorage.setItem('pyquest_session', JSON.stringify(newUser));
      setTimeout(() => {
        onAuthSuccess(newUser);
      }, 1000);
    }
  };

  // Common glassmorphism styling for text inputs
  const inputStyle = {
    width: '100%',
    padding: '12px 16px 12px 42px',
    borderRadius: '12px',
    outline: 'none',
    fontSize: '0.95rem',
    fontFamily: 'var(--font-sans)',
    color: 'var(--text-main)',
    background: 'rgba(0, 0, 0, 0.25)',
    transition: 'all 0.25s ease-in-out'
  };

  const handleInputFocus = (e) => {
    e.target.style.borderColor = 'var(--primary-sky)';
    e.target.style.boxShadow = '0 0 10px rgba(56, 189, 248, 0.35)';
    e.target.style.background = 'rgba(0, 0, 0, 0.4)';
  };

  const handleInputBlur = (e) => {
    e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
    e.target.style.boxShadow = 'none';
    e.target.style.background = 'rgba(0, 0, 0, 0.25)';
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: 'var(--bg-bone)',
      backgroundImage: `
        radial-gradient(at 0% 0%, rgba(2, 132, 199, 0.25) 0px, transparent 45%),
        radial-gradient(at 100% 100%, rgba(99, 102, 241, 0.2) 0px, transparent 45%)
      `
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '440px',
        padding: '40px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '24px',
        border: '1px solid rgba(255, 255, 255, 0.12)'
      }}>
        {/* Logo and Brand */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
          <div style={{
            background: 'rgba(56, 189, 248, 0.15)',
            color: 'var(--primary-sky)',
            padding: '16px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            boxShadow: '0 8px 24px rgba(56, 189, 248, 0.15)'
          }}>
            <Rocket size={32} style={{ transform: 'rotate(-45deg)' }} />
          </div>
          <h2 className="logo-text" style={{ fontSize: '2.2rem', margin: 0 }}>PyQuest</h2>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-light)', fontWeight: 500 }}>
            Aprende Python mediante problemas reales
          </span>
        </div>

        {/* Title */}
        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', margin: '8px 0 0 0' }}>
          {isLogin ? 'Iniciar Sesión' : 'Crear una Cuenta'}
        </h3>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Username (Only for register) */}
          {!isLogin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                Nombre de usuario
              </label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-light)' }} />
                <input
                  type="text"
                  placeholder="Tu apodo espacial"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  style={{
                    ...inputStyle,
                    border: usernameError ? '1px solid rgba(244, 63, 94, 0.5)' : '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: usernameError ? '0 0 8px rgba(244, 63, 94, 0.15)' : 'none'
                  }}
                  onFocus={handleInputFocus}
                  onBlur={handleInputBlur}
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Correo electrónico
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-light)' }} />
              <input
                type="email"
                placeholder="nombre@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  ...inputStyle,
                  border: emailError ? '1px solid rgba(244, 63, 94, 0.5)' : '1px solid rgba(255, 255, 255, 0.1)',
                  boxShadow: emailError ? '0 0 8px rgba(244, 63, 94, 0.15)' : 'none'
                }}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Contraseña
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-light)' }} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  ...inputStyle,
                  paddingRight: '44px',
                  border: passwordError ? '1px solid rgba(244, 63, 94, 0.5)' : '1px solid rgba(255, 255, 255, 0.1)',
                  boxShadow: passwordError ? '0 0 8px rgba(244, 63, 94, 0.15)' : 'none'
                }}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '12px',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-light)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '2px',
                  transition: 'color 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.color = 'var(--primary-sky)'}
                onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-light)'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Math Captcha Verification */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            background: 'rgba(255, 255, 255, 0.02)',
            padding: '16px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            boxShadow: 'var(--inset-shadow)'
          }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Verificación antirobot
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 0'
              }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500, textAlign: 'center' }}>
                  Resuelve la operación matemática:
                </span>
                <span style={{
                  background: 'rgba(56, 189, 248, 0.08)',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                  color: 'var(--primary-sky)',
                  padding: '8px 24px',
                  borderRadius: '8px',
                  fontWeight: 800,
                  fontSize: '1.4rem',
                  fontFamily: 'var(--font-mono)',
                  userSelect: 'none',
                  letterSpacing: '4px',
                  boxShadow: '0 2px 10px rgba(56, 189, 248, 0.1)',
                  marginTop: '4px'
                }}>
                  {num1} + {num2}
                </span>
              </div>
              <input
                type="number"
                placeholder="Escribe tu respuesta aquí"
                value={captchaAnswer}
                onChange={(e) => setCaptchaAnswer(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  border: captchaError ? '1px solid rgba(244, 63, 94, 0.5)' : '1px solid rgba(255, 255, 255, 0.1)',
                  outline: 'none',
                  fontSize: '0.95rem',
                  fontFamily: 'var(--font-sans)',
                  color: 'var(--text-main)',
                  background: 'rgba(0, 0, 0, 0.25)',
                  textAlign: 'center',
                  boxShadow: captchaError ? '0 0 8px rgba(244, 63, 94, 0.15)' : 'none',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--primary-sky)';
                  e.target.style.boxShadow = '0 0 8px rgba(56, 189, 248, 0.3)';
                  e.target.style.background = 'rgba(0, 0, 0, 0.4)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                  e.target.style.boxShadow = 'none';
                  e.target.style.background = 'rgba(0, 0, 0, 0.25)';
                }}
                required
              />
            </div>
          </div>

          {/* Alert Messages */}
          {errorMsg && (
            <div style={{
              color: '#fda4af',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: 'rgba(244, 63, 94, 0.1)',
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid rgba(244, 63, 94, 0.25)',
              textAlign: 'center'
            }}>
              ⚠️ {errorMsg}
            </div>
          )}

          {successMsg && (
            <div style={{
              color: '#a7f3d0',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: 'rgba(16, 185, 129, 0.1)',
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              textAlign: 'center'
            }}>
              ✅ {successMsg}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            style={{
              border: 'none',
              background: 'var(--primary-deep)',
              color: 'white',
              padding: '14px',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 12px rgba(2, 132, 199, 0.2)',
              marginTop: '8px',
              transition: 'all 0.25s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'var(--primary-hover)';
              e.currentTarget.style.boxShadow = '0 0 16px rgba(56, 189, 248, 0.35)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'var(--primary-deep)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(2, 132, 199, 0.2)';
            }}
          >
            {isLogin ? <LogIn size={18} /> : <UserPlus size={18} />}
            <span>{isLogin ? 'Ingresar' : 'Registrarse'}</span>
          </button>
        </form>

        {/* Toggle */}
        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          width: '100%',
          paddingTop: '20px',
          textAlign: 'center',
          fontSize: '0.9rem',
          color: 'var(--text-light)'
        }}>
          {isLogin ? '¿No tenés una cuenta?' : '¿Ya tenés cuenta?'}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setErrorMsg('');
              setSuccessMsg('');
              setUsernameError(false);
              setEmailError(false);
              setPasswordError(false);
            }}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--primary-sky)',
              fontWeight: 700,
              marginLeft: '6px',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            {isLogin ? 'Registrate aquí' : 'Iniciá sesión'}
          </button>
        </div>
      </div>
    </div>
  );
}
