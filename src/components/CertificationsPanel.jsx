import React, { useState } from 'react';
import { Award, Lock, Download, Printer, Rocket, ArrowLeft, ShieldCheck } from 'lucide-react';

export default function CertificationsPanel({ user, onBack }) {
  const [activeCert, setActiveCert] = useState(null);

  // Strict: ALL missions in the module must be completed to unlock the certificate
  const hasBasicCompleted        = [1, 2, 3].every(id => user.completedMissions?.includes(id));
  const hasIntermediateCompleted = [4, 5, 6].every(id => user.completedMissions?.includes(id));
  const hasExpertCompleted       = [7, 8, 9].every(id => user.completedMissions?.includes(id));

  const certificates = [
    {
      id: 'basic',
      title: 'Fundamentos de Programación en Python',
      moduleName: 'Python para Principiantes',
      description: 'Certifica el dominio de variables, tipos de datos, concatenación de cadenas, f-strings y operaciones aritméticas en Python.',
      completed: hasBasicCompleted,
      missionRequired: 'Misiones 1, 2 y 3 del Módulo Básico',
      code: 'PY-BASIC-001'
    },
    {
      id: 'intermediate',
      title: 'Toma de Decisiones y Control de Flujo',
      moduleName: 'Python Intermedio',
      description: 'Certifica el conocimiento en estructuras condicionales (if/elif/else), bucles while y for, y manipulación de listas.',
      completed: hasIntermediateCompleted,
      missionRequired: 'Misiones 4, 5 y 6 del Módulo Intermedio',
      code: 'PY-INTER-002'
    },
    {
      id: 'expert',
      title: 'Algoritmos y Estructuras de Datos Avanzadas',
      moduleName: 'Python Experto',
      description: 'Certifica la habilidad en diseño de funciones, métodos de lista e integración de múltiples paradigmas en Python.',
      completed: hasExpertCompleted,
      missionRequired: 'Misiones 7, 8 y 9 del Módulo Experto',
      code: 'PY-EXP-003'
    }
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'slideUp 0.5s ease-out' }}>
      
      {/* View Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 className="mission-title" style={{ fontSize: '2rem', marginBottom: '4px' }}>Certificaciones Especiales</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Completá las misiones de cada módulo para desbloquear tus acreditaciones de la Academia PyQuest.
          </p>
        </div>
      </div>

      {/* Grid of Certificate Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {certificates.map((cert) => (
          <div 
            key={cert.id} 
            className="glass-panel" 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between',
              gap: '20px',
              border: cert.completed ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid var(--border-glass)',
              boxShadow: cert.completed ? '0 8px 32px 0 rgba(16, 185, 129, 0.08)' : 'var(--glass-shadow)',
              opacity: cert.completed ? 1 : 0.8
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{
                  background: cert.completed ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                  color: cert.completed ? 'var(--color-success)' : 'var(--text-light)',
                  padding: '12px',
                  borderRadius: '12px',
                  border: '1px solid ' + (cert.completed ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)'),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {cert.completed ? <Award size={28} /> : <Lock size={28} />}
                </div>
                <span className="mission-tag" style={{
                  background: cert.completed ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                  color: cert.completed ? '#a7f3d0' : 'var(--text-light)',
                  border: '1px solid ' + (cert.completed ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.08)'),
                  margin: 0
                }}>
                  {cert.completed ? 'Disponible' : 'Bloqueado'}
                </span>
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '8px' }}>
                {cert.title}
              </h3>
              
              <span style={{ fontSize: '0.8rem', color: 'var(--primary-sky)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                {cert.moduleName}
              </span>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                {cert.description}
              </p>
            </div>

            <div style={{ 
              borderTop: '1px solid rgba(255, 255, 255, 0.05)', 
              paddingTop: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              {!cert.completed ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Lock size={14} />
                  <span>Requiere completar: {cert.missionRequired}</span>
                </div>
              ) : (
                <div style={{ fontSize: '0.82rem', color: '#a7f3d0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={14} />
                  <span>¡Desbloqueado con éxito! Código: {cert.code}</span>
                </div>
              )}

              <button
                disabled={!cert.completed}
                onClick={() => setActiveCert(cert)}
                style={{
                  width: '100%',
                  border: 'none',
                  background: cert.completed ? 'var(--primary-deep)' : 'rgba(255, 255, 255, 0.03)',
                  color: cert.completed ? 'white' : 'var(--text-light)',
                  padding: '12px',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: cert.completed ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.25s',
                  boxShadow: cert.completed ? '0 4px 12px rgba(2, 132, 199, 0.25)' : 'none'
                }}
                onMouseOver={(e) => {
                  if (cert.completed) {
                    e.currentTarget.style.background = 'var(--primary-hover)';
                    e.currentTarget.style.boxShadow = '0 0 16px rgba(56, 189, 248, 0.3)';
                  }
                }}
                onMouseOut={(e) => {
                  if (cert.completed) {
                    e.currentTarget.style.background = 'var(--primary-deep)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(2, 132, 199, 0.25)';
                  }
                }}
              >
                <Download size={16} />
                <span>Visualizar Credencial</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* High Fidelity Certificate Viewer Modal */}
      {activeCert && (
        <div 
          className="modal-overlay" 
          onClick={() => setActiveCert(null)}
          style={{ 
            zIndex: 200, 
            overflowY: 'auto', 
            display: 'flex', 
            alignItems: 'flex-start', 
            justifyContent: 'center',
            padding: '40px 20px',
            cursor: 'pointer'
          }}
        >
          <div 
            className="glass-panel" 
            onClick={(e) => e.stopPropagation()}
            style={{ 
              width: '95%',
              maxWidth: '800px', 
              padding: '0', 
              background: '#090d16',
              border: '2px solid rgba(56, 189, 248, 0.3)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(56, 189, 248, 0.15)',
              overflow: 'hidden',
              cursor: 'default'
            }}
          >
            {/* Action Bar (Not printed) */}
            <div className="no-print" style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              padding: '16px 24px', 
              background: 'rgba(2, 6, 23, 0.8)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              <button 
                onClick={() => setActiveCert(null)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--text-main)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.9rem'
                }}
              >
                <ArrowLeft size={16} />
                <span>Volver</span>
              </button>
              
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={handlePrint}
                  style={{
                    border: 'none',
                    background: 'var(--primary-deep)',
                    color: 'white',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Printer size={16} />
                  <span>Imprimir / Guardar PDF</span>
                </button>
              </div>
            </div>

            {/* Certificate Container (Prints) */}
            <div id="printable-certificate" style={{
              padding: '48px',
              textAlign: 'center',
              position: 'relative',
              background: '#040812',
              backgroundImage: 'radial-gradient(circle at center, #0b152d 0%, #030712 100%)',
              border: '20px solid #090d16',
              outline: '1px solid rgba(56, 189, 248, 0.2)',
              outlineOffset: '-10px',
              color: '#f8fafc',
              minHeight: '480px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '24px'
            }}>
              {/* Decorative Hologram Lines */}
              <div style={{
                position: 'absolute',
                top: '20px',
                left: '20px',
                right: '20px',
                bottom: '20px',
                border: '1px solid rgba(56, 189, 248, 0.08)',
                pointerEvents: 'none'
              }}></div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <Rocket size={40} style={{ color: 'var(--primary-sky)', filter: 'drop-shadow(0 0 8px rgba(56, 189, 248, 0.5))' }} />
                <span style={{ 
                  fontFamily: 'var(--font-mono)', 
                  fontSize: '0.85rem', 
                  color: 'var(--primary-sky)', 
                  letterSpacing: '3px',
                  fontWeight: 700,
                  textTransform: 'uppercase'
                }}>
                  Academia Espacial PyQuest
                </span>
              </div>

              <h1 style={{ 
                fontFamily: 'var(--font-sans)', 
                fontSize: '2.4rem', 
                fontWeight: 800,
                background: 'linear-gradient(135deg, #f8fafc 0%, #cbd5e1 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                margin: '8px 0 0 0'
              }}>
                CERTIFICADO DE LOGRO
              </h1>

              <div style={{ width: '80px', height: '2px', background: 'linear-gradient(90deg, transparent, var(--primary-sky), transparent)' }}></div>

              <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', margin: 0 }}>
                Otorgado con honor y mérito a:
              </p>

              <h2 style={{ 
                fontFamily: 'var(--font-sans)', 
                fontSize: '2.2rem', 
                fontWeight: 800, 
                color: 'var(--primary-sky)', 
                textShadow: '0 0 12px rgba(56, 189, 248, 0.3)',
                margin: '4px 0'
              }}>
                {user.username}
              </h2>

              <p style={{ fontSize: '0.95rem', color: 'var(--text-light)', maxWidth: '580px', lineHeight: '1.6', margin: 0 }}>
                Por haber completado con éxito la simulación teórica y práctica del módulo 
                <strong style={{ color: 'var(--text-main)' }}> {activeCert.moduleName}</strong>, 
                demostrando plenas aptitudes en resolver problemas de código mediante la programación en Python 
                bajo las directrices de navegación espacial del simulador de vuelo PyQuest.
              </p>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                width: '100%', 
                maxWidth: '600px', 
                marginTop: '32px',
                fontSize: '0.8rem',
                color: 'var(--text-light)',
                fontFamily: 'var(--font-mono)'
              }}>
                <div style={{ textAlign: 'left', borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '8px', width: '180px' }}>
                  <span>FIRMA DE CONTROL</span>
                  <br />
                  <span style={{ color: 'var(--primary-sky)', fontWeight: 'bold' }}>Sistemas PyQuest v1.0</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'rgba(56, 189, 248, 0.05)',
                    border: '2px dashed rgba(56, 189, 248, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--primary-sky)',
                    fontWeight: 'bold',
                    fontSize: '0.7rem'
                  }}>
                    SELLO
                  </div>
                </div>
                <div style={{ textAlign: 'right', borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '8px', width: '180px' }}>
                  <span>ID DE CREDENCIAL</span>
                  <br />
                  <span style={{ color: 'var(--primary-sky)', fontWeight: 'bold' }}>{activeCert.code}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
