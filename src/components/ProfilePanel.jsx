import React, { useState } from 'react';
import { User, Mail, Shield, Camera, X, LogOut, Save, Trophy, Award } from 'lucide-react';

const DEFAULT_AVATARS = [
  { id: 'avatar_astronaut', name: 'Astronauta 🚀', emoji: '🧑‍🚀' },
  { id: 'avatar_alien', name: 'Marciano 👽', emoji: '👽' },
  { id: 'avatar_robot', name: 'Robot 🤖', emoji: '🤖' },
  { id: 'avatar_star', name: 'Estrella ⭐', emoji: '⭐' }
];

export default function ProfilePanel({ user, onUpdateUser, onLogout, onClose, isInline = false }) {
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [selectedAvatarId, setSelectedAvatarId] = useState(user.avatarId || 'avatar_astronaut');
  const [customAvatar, setCustomAvatar] = useState(user.avatar || '');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Handle custom image upload and convert to base64
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 1.5 * 1024 * 1024) { // 1.5MB limit
      setErrorMsg('La imagen es demasiado grande. El límite es 1.5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      setCustomAvatar(uploadEvent.target.result);
      setSelectedAvatarId('custom');
      setErrorMsg('');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!username || !email) {
      setErrorMsg('El nombre de usuario y el correo no pueden estar vacíos.');
      return;
    }

    const updatedUser = {
      ...user,
      username,
      email,
      avatarId: selectedAvatarId,
      avatar: selectedAvatarId === 'custom' ? customAvatar : null
    };

    // Update session
    localStorage.setItem('pyquest_session', JSON.stringify(updatedUser));

    // Update global users database
    const users = JSON.parse(localStorage.getItem('pyquest_users') || '[]');
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex] = {
        ...users[userIndex],
        username,
        email,
        avatarId: selectedAvatarId,
        avatar: selectedAvatarId === 'custom' ? customAvatar : null
      };
      localStorage.setItem('pyquest_users', JSON.stringify(users));
    }

    setSuccessMsg('¡Perfil actualizado con éxito!');
    onUpdateUser(updatedUser);

    setTimeout(() => {
      setSuccessMsg('');
      onClose();
    }, 1000);
  };

  // Get current avatar display
  const getAvatarDisplay = () => {
    if (selectedAvatarId === 'custom' && customAvatar) {
      return (
        <img 
          src={customAvatar} 
          alt="Avatar" 
          style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} 
        />
      );
    }
    const avatarInfo = DEFAULT_AVATARS.find(a => a.id === selectedAvatarId) || DEFAULT_AVATARS[0];
    return (
      <span style={{ fontSize: '3.5rem' }}>
        {avatarInfo.emoji}
      </span>
    );
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px 12px 38px',
    borderRadius: '10px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    outline: 'none',
    fontSize: '0.9rem',
    fontFamily: 'var(--font-sans)',
    color: 'var(--text-main)',
    background: 'rgba(0, 0, 0, 0.25)',
    fontWeight: 500,
    transition: 'all 0.2s ease'
  };

  const handleInputFocus = (e) => {
    e.target.style.borderColor = 'var(--primary-sky)';
    e.target.style.boxShadow = '0 0 8px rgba(56, 189, 248, 0.3)';
    e.target.style.background = 'rgba(0, 0, 0, 0.4)';
  };

  const handleInputBlur = (e) => {
    e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
    e.target.style.boxShadow = 'none';
    e.target.style.background = 'rgba(0, 0, 0, 0.25)';
  };

  const contentStyle = isInline ? {
    width: '100%',
    padding: '32px',
    position: 'relative',
    border: '1px solid rgba(255, 255, 255, 0.12)',
    margin: '0 auto',
    maxWidth: '520px'
  } : {
    maxWidth: '520px',
    padding: '32px',
    position: 'relative',
    border: '1px solid rgba(255, 255, 255, 0.12)'
  };

  const mainPanelMarkup = (
    <div className={isInline ? "glass-panel" : "modal-content"} style={contentStyle}>
      {/* Close Button */}
      {!isInline && (
        <button 
          onClick={onClose} 
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            color: 'var(--text-light)',
            cursor: 'pointer'
          }}
        >
          <X size={24} />
        </button>
      )}

        <h3 className="modal-title" style={{ fontSize: '1.6rem', marginBottom: '8px' }}>
          Perfil de Tripulación
        </h3>
        <p className="modal-text" style={{ margin: 0, color: 'var(--text-light)' }}>
          Personaliza tu identificación de vuelo
        </p>

        {/* Avatar Display */}
        <div style={{ position: 'relative', marginTop: '16px', marginBottom: '24px' }}>
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: 'rgba(56, 189, 248, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '3px solid var(--primary-sky)',
            boxShadow: '0 4px 16px rgba(14, 165, 233, 0.15)',
            overflow: 'hidden'
          }}>
            {getAvatarDisplay()}
          </div>
          {/* Upload File Input */}
          <label style={{
            position: 'absolute',
            bottom: '0',
            right: '0',
            background: 'var(--primary-deep)',
            color: 'white',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            border: '2px solid #0f172a',
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
          }}>
            <Camera size={14} />
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageUpload} 
              style={{ display: 'none' }} 
            />
          </label>
        </div>

        {/* Profile Inputs */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
          
          {/* Predefined Avatars List */}
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
              Elige tu Avatar del Sistema
            </span>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {DEFAULT_AVATARS.map((avatar) => {
                const isSelected = selectedAvatarId === avatar.id;
                return (
                  <button
                    key={avatar.id}
                    onClick={() => {
                      setSelectedAvatarId(avatar.id);
                      setErrorMsg('');
                    }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '10px',
                      border: isSelected ? '1px solid var(--primary-sky)' : '1px solid rgba(255, 255, 255, 0.08)',
                      background: isSelected ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.2s',
                      boxShadow: isSelected ? '0 0 10px rgba(56, 189, 248, 0.2)' : 'none'
                    }}
                  >
                    <span>{avatar.emoji}</span>
                    <span style={{ color: isSelected ? 'var(--primary-sky)' : 'var(--text-light)' }}>
                      {avatar.name.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Username */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Nombre de tripulante
            </label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-light)' }} />
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={inputStyle}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
              />
            </div>
          </div>

          {/* Email */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Correo de vuelo
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-light)' }} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
              />
            </div>
          </div>

          {/* Progress Card */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.25)',
            padding: '14px 18px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Trophy size={20} style={{ color: 'var(--primary-sky)' }} />
              <div>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', display: 'block' }}>
                  Progreso del Piloto
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                  Misiones superadas
                </span>
              </div>
            </div>
            <span style={{ 
              fontWeight: 800, 
              color: 'var(--primary-sky)', 
              fontSize: '1.2rem',
              background: 'rgba(255, 255, 255, 0.05)',
              padding: '4px 12px',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              textShadow: '0 0 6px rgba(56, 189, 248, 0.2)'
            }}>
              {user.completedMissions ? user.completedMissions.length : 0} / 9
            </span>
          </div>

          {/* Insignias y Logros */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', textAlign: 'left' }}>
              Insignias de Honor
            </span>
            <div style={{ display: 'flex', gap: '12px' }}>
              {/* Insignia Básica */}
              <div style={{
                flex: 1,
                background: [1, 2, 3].every(id => user.completedMissions?.includes(id)) ? 'rgba(56, 189, 248, 0.08)' : 'rgba(255, 255, 255, 0.01)',
                border: [1, 2, 3].every(id => user.completedMissions?.includes(id)) ? '1px solid rgba(56, 189, 248, 0.25)' : '1px solid rgba(255, 255, 255, 0.03)',
                opacity: [1, 2, 3].every(id => user.completedMissions?.includes(id)) ? 1 : 0.3,
                borderRadius: '12px',
                padding: '12px 8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '6px',
                transition: 'all 0.3s ease'
              }}>
                <Trophy size={22} style={{ color: [1, 2, 3].every(id => user.completedMissions?.includes(id)) ? 'var(--primary-sky)' : 'var(--text-light)', filter: [1, 2, 3].every(id => user.completedMissions?.includes(id)) ? 'drop-shadow(0 0 6px rgba(56, 189, 248, 0.4))' : 'none' }} />
                <div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: [1, 2, 3].every(id => user.completedMissions?.includes(id)) ? 'var(--text-main)' : 'var(--text-light)', display: 'block' }}>
                    Pionero de Órbita
                  </span>
                  <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                    Módulo Básico
                  </span>
                </div>
              </div>

              {/* Insignia Intermedia */}
              <div style={{
                flex: 1,
                background: [4, 5, 6].every(id => user.completedMissions?.includes(id)) ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255, 255, 255, 0.01)',
                border: [4, 5, 6].every(id => user.completedMissions?.includes(id)) ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid rgba(255, 255, 255, 0.03)',
                opacity: [4, 5, 6].every(id => user.completedMissions?.includes(id)) ? 1 : 0.3,
                borderRadius: '12px',
                padding: '12px 8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '6px',
                transition: 'all 0.3s ease'
              }}>
                <Shield size={22} style={{ color: [4, 5, 6].every(id => user.completedMissions?.includes(id)) ? 'var(--color-success)' : 'var(--text-light)', filter: [4, 5, 6].every(id => user.completedMissions?.includes(id)) ? 'drop-shadow(0 0 6px rgba(16, 185, 129, 0.4))' : 'none' }} />
                <div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: [4, 5, 6].every(id => user.completedMissions?.includes(id)) ? 'var(--text-main)' : 'var(--text-light)', display: 'block' }}>
                    Navegante del Vacío
                  </span>
                  <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                    Módulo Intermedio
                  </span>
                </div>
              </div>

              {/* Insignia Experta */}
              <div style={{
                flex: 1,
                background: [7, 8, 9].every(id => user.completedMissions?.includes(id)) ? 'rgba(167, 139, 250, 0.08)' : 'rgba(255, 255, 255, 0.01)',
                border: [7, 8, 9].every(id => user.completedMissions?.includes(id)) ? '1px solid rgba(167, 139, 250, 0.25)' : '1px solid rgba(255, 255, 255, 0.03)',
                opacity: [7, 8, 9].every(id => user.completedMissions?.includes(id)) ? 1 : 0.3,
                borderRadius: '12px',
                padding: '12px 8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '6px',
                transition: 'all 0.3s ease'
              }}>
                <Award size={22} style={{ color: [7, 8, 9].every(id => user.completedMissions?.includes(id)) ? '#a78bfa' : 'var(--text-light)', filter: [7, 8, 9].every(id => user.completedMissions?.includes(id)) ? 'drop-shadow(0 0 6px rgba(167, 139, 250, 0.4))' : 'none' }} />
                <div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: [7, 8, 9].every(id => user.completedMissions?.includes(id)) ? 'var(--text-main)' : 'var(--text-light)', display: 'block' }}>
                    Comandante Estelar
                  </span>
                  <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                    Módulo Experto
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Alert messages */}
          {errorMsg && (
            <div style={{
              color: '#fda4af',
              fontSize: '0.8rem',
              fontWeight: 600,
              background: 'rgba(244, 63, 94, 0.1)',
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid rgba(244, 63, 94, 0.2)',
              textAlign: 'center'
            }}>
              ⚠️ {errorMsg}
            </div>
          )}

          {successMsg && (
            <div style={{
              color: '#a7f3d0',
              fontSize: '0.8rem',
              fontWeight: 600,
              background: 'rgba(16, 185, 129, 0.1)',
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              textAlign: 'center'
            }}>
              ✅ {successMsg}
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
            <button
              onClick={onLogout}
              style={{
                flex: '1',
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid var(--color-error)',
                background: 'transparent',
                color: 'var(--color-error)',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'rgba(244, 63, 94, 0.08)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <LogOut size={16} />
              <span>Cerrar Sesión</span>
            </button>
            <button
              onClick={handleSave}
              style={{
                flex: '1.2',
                padding: '12px',
                borderRadius: '10px',
                border: 'none',
                background: 'var(--primary-deep)',
                color: 'white',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.2)',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'var(--primary-hover)';
                e.currentTarget.style.boxShadow = '0 0 14px rgba(56, 189, 248, 0.35)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'var(--primary-deep)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(2, 132, 199, 0.2)';
              }}
            >
              <Save size={16} />
              <span>Guardar</span>
            </button>
          </div>

        </div>
      </div>
  );

  if (isInline) {
    return mainPanelMarkup;
  }

  return (
    <div className="modal-overlay">
      {mainPanelMarkup}
    </div>
  );
}
