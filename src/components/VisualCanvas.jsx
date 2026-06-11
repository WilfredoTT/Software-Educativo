import React, { useEffect, useState } from 'react';
import {
  Rocket, ShieldAlert, Award, Radio, Activity,
  Zap, Clock, Users, Shield, Signal, CheckCircle2,
  XCircle, Cpu, AlertTriangle, Database
} from 'lucide-react';

/* ─────────────────────────────────────────────
   Shared sub-components used across simulations
───────────────────────────────────────────── */

/** LED-style status indicator */
function StatusDot({ active, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.68rem', fontFamily: 'var(--font-mono)' }}>
      <div style={{
        width: '7px', height: '7px', borderRadius: '50%',
        background: active ? 'var(--color-success)' : '#334155',
        boxShadow: active ? '0 0 6px var(--color-success)' : 'none',
        transition: 'all 0.4s ease',
        flexShrink: 0
      }} />
      <span style={{ color: active ? 'var(--color-success)' : '#475569', transition: 'color 0.4s' }}>{label}</span>
    </div>
  );
}

/** HUD overlay strip at the top of each scene */
function HudOverlay({ children }) {
  return (
    <div style={{
      position: 'absolute', top: '16px', left: '16px', right: '16px',
      display: 'flex', gap: '10px', flexWrap: 'wrap',
      background: 'rgba(0,0,0,0.50)', padding: '7px 12px',
      borderRadius: '10px', border: '1px solid rgba(255,255,255,0.07)',
      fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#fff', zIndex: 30
    }}>
      {children}
    </div>
  );
}

/** Success ribbon at the bottom of the scene */
function SuccessOverlay({ text }) {
  return (
    <div style={{
      position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
      color: 'var(--color-success)', fontWeight: 800, fontSize: '0.95rem',
      textShadow: '0 0 12px rgba(16,185,129,0.6)', fontFamily: 'var(--font-sans)',
      animation: 'float 3s infinite', whiteSpace: 'nowrap', textAlign: 'center',
      background: 'rgba(16,185,129,0.08)', padding: '6px 16px', borderRadius: '8px',
      border: '1px solid rgba(16,185,129,0.2)'
    }}>
      🚀 {text}
    </div>
  );
}

/** Error banner at the bottom of the scene */
function ErrorOverlay({ text }) {
  return (
    <div style={{
      position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
      color: 'var(--color-error)', fontWeight: 700, fontSize: '0.85rem',
      fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap', textAlign: 'center',
      background: 'rgba(239,68,68,0.08)', padding: '6px 16px', borderRadius: '8px',
      border: '1px solid rgba(239,68,68,0.2)'
    }}>
      ❌ {text}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Mission-specific scene components
───────────────────────────────────────────── */

/** M3 — F-strings & Concatenation: transmission terminal */
function Mission3({ ok, isSuccess, isError }) {
  const channels = [
    {
      label: 'CANAL A — Concatenación  (+)',
      flag: 'concat_correcto',
      example: '"Nave: PyQuest-1 | Energía: 100%"',
    },
    {
      label: 'CANAL B — F-String  (f"...")',
      flag: 'fstring_correcto',
      example: '"TRANSMISIÓN: PyQuest-1, E:100%"',
    },
  ];

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px', padding: '64px 20px 48px' }}>
      <HudOverlay>
        <StatusDot active={ok('var_nombre_nave_existe')} label="VARS" />
        <StatusDot active={ok('concat_correcto')}        label="CONCAT" />
        <StatusDot active={ok('fstring_correcto')}       label="F-STRING" />
        <StatusDot active={ok('print_ambos')}            label="TRANSMISIÓN" />
      </HudOverlay>

      <Signal
        size={30}
        style={{
          color: isSuccess ? 'var(--color-success)' : ok('print_ambos') ? 'var(--primary-sky)' : '#334155',
          filter: isSuccess ? 'drop-shadow(0 0 8px rgba(16,185,129,0.5))' : 'none',
          transition: 'all 0.5s ease'
        }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', maxWidth: '310px' }}>
        {channels.map((ch) => {
          const active = ok(ch.flag);
          return (
            <div key={ch.flag} style={{
              background: active ? 'rgba(16,185,129,0.07)' : 'rgba(255,255,255,0.02)',
              border: `1px solid ${active ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.06)'}`,
              borderRadius: '8px', padding: '9px 12px', transition: 'all 0.5s ease'
            }}>
              <div style={{ color: active ? 'var(--color-success)' : '#64748b', fontSize: '0.6rem', fontFamily: 'var(--font-mono)', fontWeight: 700, marginBottom: '4px' }}>
                {ch.label}
              </div>
              <div style={{ color: active ? '#a7f3d0' : '#334155', fontFamily: 'var(--font-mono)', fontSize: '0.67rem', transition: 'color 0.5s' }}>
                {active ? ch.example : '· · · aguardando datos · · ·'}
              </div>
            </div>
          );
        })}
      </div>

      {isSuccess && <SuccessOverlay text="¡TRANSMISIÓN EXITOSA!" />}
      {isError   && <ErrorOverlay   text="ERROR DE TRANSMISIÓN" />}
    </div>
  );
}

/** M4 — Arithmetic: engineering calibration dashboard */
function Mission4({ ok, isSuccess, isError }) {
  const CIRCUM = 2 * Math.PI * 16; // r=16

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', padding: '64px 16px 48px' }}>
      <HudOverlay>
        <StatusDot active={ok('combustible_correcto')} label="COMBUSTIBLE" />
        <StatusDot active={ok('tiempo_correcto')}      label="TIEMPO ETA" />
        <StatusDot active={ok('empuje_correcto')}      label="EMPUJE" />
      </HudOverlay>

      <div style={{ display: 'flex', gap: '14px', width: '100%', maxWidth: '300px' }}>

        {/* Fuel vertical bar */}
        <div style={{ flex: 1, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <Zap size={16} style={{ color: ok('combustible_correcto') ? 'var(--color-success)' : '#475569', transition: 'color 0.5s' }} />
          <div style={{ width: '18px', height: '68px', background: '#1e293b', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
            <div style={{ position: 'absolute', bottom: 0, width: '100%', height: ok('combustible_correcto') ? '76%' : '5%', background: 'linear-gradient(0deg, var(--primary-sky), var(--color-success))', transition: 'height 1.2s ease' }} />
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: ok('combustible_correcto') ? '#a7f3d0' : '#475569', textAlign: 'center', transition: 'color 0.5s' }}>
            <div>FUEL</div>
            <div style={{ fontWeight: 700 }}>{ok('combustible_correcto') ? '380u' : '???'}</div>
          </div>
        </div>

        {/* ETA clock display */}
        <div style={{ flex: 1, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <Clock size={16} style={{ color: ok('tiempo_correcto') ? 'var(--color-success)' : '#475569', transition: 'color 0.5s' }} />
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', fontWeight: 800, color: ok('tiempo_correcto') ? 'var(--primary-sky)' : '#334155', textShadow: ok('tiempo_correcto') ? '0 0 10px rgba(56,189,248,0.5)' : 'none', transition: 'all 0.6s ease', lineHeight: 1.1 }}>
            {ok('tiempo_correcto') ? '6.0h' : '--:--'}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: ok('tiempo_correcto') ? '#a7f3d0' : '#475569', textAlign: 'center' }}>
            <div>TIEMPO</div>
            <div style={{ fontWeight: 700 }}>ETA</div>
          </div>
        </div>

        {/* Thrust circular gauge */}
        <div style={{ flex: 1, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <Rocket size={16} style={{ color: ok('empuje_correcto') ? 'var(--color-success)' : '#475569', transform: 'rotate(-45deg)', transition: 'color 0.5s' }} />
          <div style={{ position: 'relative', width: '46px', height: '46px' }}>
            <svg viewBox="0 0 40 40" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
              <circle cx="20" cy="20" r="16" fill="none" stroke="#1e293b" strokeWidth="4" />
              <circle cx="20" cy="20" r="16" fill="none"
                stroke={ok('empuje_correcto') ? '#10b981' : '#334155'}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${ok('empuje_correcto') ? (76 / 100) * CIRCUM : 0} ${CIRCUM}`}
                style={{ transition: 'stroke-dasharray 1.2s ease, stroke 0.5s ease' }}
              />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.62rem', fontWeight: 700, color: ok('empuje_correcto') ? '#a7f3d0' : '#475569' }}>
              {ok('empuje_correcto') ? '76%' : '?%'}
            </div>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: ok('empuje_correcto') ? '#a7f3d0' : '#475569', textAlign: 'center' }}>
            EMPUJE
          </div>
        </div>
      </div>

      {isSuccess && <SuccessOverlay text="¡CALIBRACIÓN COMPLETA!" />}
      {isError   && <ErrorOverlay   text="CALIBRACIÓN FALLIDA" />}
    </div>
  );
}

/** M5 — While loop: energy depletion monitor */
function Mission5({ ok, isSuccess, isError }) {
  // 7 energy levels: 100, 85, 70, 55, 40, 25, 10
  const levels = [100, 85, 70, 55, 40, 25, 10];
  const showSteps = ok('imprime_turnos') || ok('energia_final_correcta');

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px', padding: '64px 16px 48px' }}>
      <HudOverlay>
        <StatusDot active={ok('usa_while')}             label="WHILE" />
        <StatusDot active={ok('descuenta_energia')}     label="DESCUENTO" />
        <StatusDot active={ok('imprime_turnos')}        label="PRINT TURNOS" />
        <StatusDot active={ok('energia_final_correcta')} label="ENERGÍA FINAL" />
      </HudOverlay>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%', maxWidth: '280px' }}>
        {levels.map((val, idx) => {
          const isLastLevel = idx === levels.length - 1;
          const shouldShow  = showSteps || isLastLevel;
          const barWidth    = `${val}%`;

          return (
            <div key={val} style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: shouldShow ? 1 : 0.2, transition: 'opacity 0.6s ease' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: '#64748b', width: '28px', textAlign: 'right', flexShrink: 0 }}>
                {idx === 0 ? 'INICIO' : `T${idx}`}
              </span>
              <div style={{ flex: 1, height: '10px', background: '#1e293b', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{
                  width: barWidth,
                  height: '100%',
                  background: val > 50
                    ? 'linear-gradient(90deg, #10b981, #38bdf8)'
                    : val > 20
                    ? 'linear-gradient(90deg, #f59e0b, #ef4444)'
                    : 'linear-gradient(90deg, #ef4444, #dc2626)',
                  borderRadius: '5px',
                  transition: 'width 0.8s ease'
                }} />
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: val === 10 ? 'var(--color-error)' : '#94a3b8', width: '32px', flexShrink: 0 }}>
                {val}%
              </span>
            </div>
          );
        })}
      </div>

      {ok('energia_final_correcta') && !isSuccess && (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#f59e0b', textAlign: 'center' }}>
          6 ciclos · Energía final: 10%
        </div>
      )}

      {isSuccess && <SuccessOverlay text="¡MONITOREO COMPLETADO — 6 CICLOS!" />}
      {isError   && <ErrorOverlay   text="BUCLE CON ERRORES" />}
    </div>
  );
}

/** M6 — For loop + lists: sector radar scanner */
function Mission6({ ok, isSuccess, isError, simulationState }) {
  const sectors = [
    { id: 'SEC-01', danger: true  },
    { id: 'SEC-02', danger: false },
    { id: 'SEC-03', danger: true  },
    { id: 'SEC-04', danger: false },
    { id: 'SEC-05', danger: false },
  ];
  const showSectors = ok('lista_sectores');
  const showScan    = ok('usa_for');
  const showCount   = ok('cuenta_peligrosos');

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px', padding: '64px 16px 48px' }}>
      <HudOverlay>
        <StatusDot active={ok('lista_sectores')}     label="LISTA" />
        <StatusDot active={ok('usa_for')}            label="BUCLE FOR" />
        <StatusDot active={ok('cuenta_peligrosos')}  label="CONTADOR" />
        <StatusDot active={ok('alerta_emitida')}     label="ALERTA" />
      </HudOverlay>

      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', maxWidth: '300px' }}>
        {sectors.map((sec, idx) => {
          const isActive = showSectors;
          const color    = sec.danger ? '#ef4444' : '#10b981';
          const bg       = sec.danger ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)';
          const border   = sec.danger ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)';

          return (
            <div key={sec.id} style={{
              width: '52px',
              background: isActive ? bg : 'rgba(255,255,255,0.02)',
              border: `1px solid ${isActive ? border : 'rgba(255,255,255,0.06)'}`,
              borderRadius: '8px', padding: '8px 4px',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px',
              transition: 'all 0.5s ease',
              animationDelay: `${idx * 0.15}s`
            }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: isActive ? color : '#334155', boxShadow: isActive ? `0 0 8px ${color}` : 'none', transition: 'all 0.5s ease' }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: isActive ? color : '#475569', fontWeight: 700, transition: 'color 0.5s' }}>{sec.id}</span>
              {showScan && isActive && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: sec.danger ? '#fca5a5' : '#6ee7b7' }}>
                  {sec.danger ? '⚠ PEL' : '✓ OK'}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {showCount && (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#f59e0b', textAlign: 'center' }}>
          Sectores peligrosos detectados: <strong>2</strong>
        </div>
      )}

      {isSuccess && <SuccessOverlay text="¡ESCANEO COMPLETO — ALERTA EMITIDA!" />}
      {isError   && <ErrorOverlay   text="ERROR EN RADAR" />}
    </div>
  );
}

/** M7 — Functions def/return: function call visualizer */
function Mission7({ ok, isSuccess, isError }) {
  const calls = [
    { arg: 30,  label: 'cerca (30m)',   result: '"GIRAR_IZQUIERDA"',    flag: 'test_cerca' },
    { arg: 75,  label: 'medio (75m)',   result: '"REDUCIR_VELOCIDAD"',  flag: 'test_medio' },
    { arg: 150, label: 'lejos (150m)',  result: '"MANTENER_CURSO"',     flag: 'test_lejos' },
  ];

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '64px 16px 48px' }}>
      <HudOverlay>
        <StatusDot active={ok('funcion_definida')} label="DEF" />
        <StatusDot active={ok('retorna_string')}   label="RETURN" />
        <StatusDot active={ok('test_cerca')}        label="CASO 1" />
        <StatusDot active={ok('test_medio')}        label="CASO 2" />
        <StatusDot active={ok('test_lejos')}        label="CASO 3" />
      </HudOverlay>

      {/* Function signature card */}
      <div style={{
        background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.2)',
        borderRadius: '8px', padding: '7px 14px', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--primary-sky)',
        opacity: ok('funcion_definida') ? 1 : 0.3, transition: 'opacity 0.5s'
      }}>
        def calcular_maniobra(distancia):
      </div>

      {/* Call results */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', width: '100%', maxWidth: '300px' }}>
        {calls.map((c) => {
          const active = ok(c.flag);
          return (
            <div key={c.flag} style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: active ? 1 : 0.25, transition: 'opacity 0.5s' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: '#94a3b8', flexShrink: 0, width: '80px' }}>
                {c.label}
              </span>
              <span style={{ color: '#475569', fontSize: '0.7rem' }}>→</span>
              <div style={{
                flex: 1, background: active ? 'rgba(16,185,129,0.07)' : 'rgba(255,255,255,0.02)',
                border: `1px solid ${active ? 'rgba(16,185,129,0.25)' : 'rgba(255,255,255,0.05)'}`,
                borderRadius: '6px', padding: '5px 10px',
                fontFamily: 'var(--font-mono)', fontSize: '0.65rem',
                color: active ? '#a7f3d0' : '#334155', transition: 'all 0.5s'
              }}>
                {active ? c.result : '???'}
              </div>
            </div>
          );
        })}
      </div>

      {isSuccess && <SuccessOverlay text="¡FUNCIÓN VERIFICADA — 3/3 CASOS OK!" />}
      {isError   && <ErrorOverlay   text="FUNCIÓN CON ERRORES" />}
    </div>
  );
}

/** M8 — List methods: crew roster board */
function Mission8({ ok, isSuccess, isError }) {
  const initial  = ['Comandante Torres', 'Dr. Rodríguez', 'Ing. Chen', 'Médico Kim'];
  const removed  = ['Dr. Rodríguez', 'Ing. Chen'];
  const added    = ['Dra. Kim', 'Ing. Okonkwo', 'Esp. Álvarez'];
  const showRemove = ok('remove_evacuados');
  const showAdd    = ok('append_nuevos');

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '64px 16px 48px' }}>
      <HudOverlay>
        <StatusDot active={ok('remove_evacuados')} label="EVACUADOS" />
        <StatusDot active={ok('append_nuevos')}    label="NUEVOS" />
        <StatusDot active={ok('len_correcto')}     label="LEN=5" />
        <StatusDot active={ok('reporte_impreso')}  label="REPORTE" />
      </HudOverlay>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
        <Users size={16} style={{ color: 'var(--primary-sky)' }} />
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--primary-sky)', fontWeight: 700 }}>
          TRIPULACIÓN — MÓDULO BETA
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', width: '100%', maxWidth: '280px' }}>
        {/* Initial crew */}
        {initial.map((name) => {
          const isRemoved = showRemove && removed.includes(name);
          return (
            <div key={name} style={{
              display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 10px',
              background: isRemoved ? 'rgba(239,68,68,0.06)' : 'rgba(255,255,255,0.02)',
              border: `1px solid ${isRemoved ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.06)'}`,
              borderRadius: '6px', transition: 'all 0.5s ease',
              opacity: isRemoved ? 0.5 : 1
            }}>
              <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: isRemoved ? '#ef4444' : '#94a3b8', flexShrink: 0 }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: isRemoved ? '#ef4444' : '#94a3b8', textDecoration: isRemoved ? 'line-through' : 'none', transition: 'all 0.5s' }}>
                {name}
              </span>
              {isRemoved && <span style={{ marginLeft: 'auto', fontSize: '0.6rem', color: '#ef4444', fontFamily: 'var(--font-mono)' }}>EVACUADO</span>}
            </div>
          );
        })}

        {/* New crew */}
        {showAdd && added.map((name) => (
          <div key={name} style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 10px',
            background: 'rgba(16,185,129,0.08)',
            border: '1px solid rgba(16,185,129,0.25)',
            borderRadius: '6px', animation: 'slideUp 0.4s ease-out'
          }}>
            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981', flexShrink: 0 }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: '#a7f3d0' }}>
              {name}
            </span>
            <span style={{ marginLeft: 'auto', fontSize: '0.6rem', color: '#10b981', fontFamily: 'var(--font-mono)' }}>NUEVO</span>
          </div>
        ))}
      </div>

      {ok('len_correcto') && (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#f59e0b', textAlign: 'center' }}>
          Total tripulación: <strong>5</strong> miembros
        </div>
      )}

      {isSuccess && <SuccessOverlay text="¡TRIPULACIÓN ACTUALIZADA!" />}
      {isError   && <ErrorOverlay   text="ERROR EN ROSTER" />}
    </div>
  );
}

/** M9 — Integration: defense threat matrix */
function Mission9({ ok, isSuccess, isError }) {
  const threats = [
    { id: 'AST-001', priority: 'CRÍTICA',  maneuver: 'GIRAR_IZQUIERDA',    color: '#ef4444' },
    { id: 'AST-002', priority: 'MEDIA',    maneuver: 'REDUCIR_VELOCIDAD',   color: '#f59e0b' },
    { id: 'AST-003', priority: 'CRÍTICA',  maneuver: 'GIRAR_IZQUIERDA',    color: '#ef4444' },
    { id: 'AST-004', priority: 'BAJA',     maneuver: 'MANTENER_CURSO',      color: '#10b981' },
  ];
  const showThreats  = ok('funcion_analizar') || ok('procesa_lista');
  const showManeuver = ok('prioridad_critica');
  const showCount    = ok('cuenta_criticas');

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '64px 16px 48px' }}>
      <HudOverlay>
        <StatusDot active={ok('funcion_analizar')}   label="FUNCIÓN" />
        <StatusDot active={ok('prioridad_critica')}  label="PRIORIDADES" />
        <StatusDot active={ok('procesa_lista')}      label="LISTA" />
        <StatusDot active={ok('cuenta_criticas')}    label="CONTEO" />
        <StatusDot active={ok('reporte_completo')}   label="REPORTE" />
      </HudOverlay>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
        <Shield size={16} style={{ color: '#a78bfa' }} />
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#a78bfa', fontWeight: 700 }}>
          SISTEMA DE DEFENSA — MATRIZ DE AMENAZAS
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', width: '100%', maxWidth: '300px' }}>
        {threats.map((t) => (
          <div key={t.id} style={{
            background: showThreats ? `${t.color}0d` : 'rgba(255,255,255,0.02)',
            border: `1px solid ${showThreats ? `${t.color}40` : 'rgba(255,255,255,0.06)'}`,
            borderRadius: '8px', padding: '8px 10px', transition: 'all 0.5s ease'
          }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: showThreats ? t.color : '#475569', fontWeight: 700, marginBottom: '4px', transition: 'color 0.5s' }}>
              {t.id}
            </div>
            {showThreats && (
              <>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: t.color, fontWeight: 700 }}>
                  {t.priority}
                </div>
                {showManeuver && (
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: '#94a3b8', marginTop: '2px' }}>
                    → {t.maneuver}
                  </div>
                )}
              </>
            )}
            {!showThreats && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: '#334155' }}>SIN ANALIZAR</div>
            )}
          </div>
        ))}
      </div>

      {showCount && (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#ef4444', textAlign: 'center' }}>
          Amenazas críticas: <strong>2</strong>
        </div>
      )}

      {isSuccess && <SuccessOverlay text="¡SISTEMA DE DEFENSA ACTIVADO!" />}
      {isError   && <ErrorOverlay   text="FALLO EN ANÁLISIS" />}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main VisualCanvas component
───────────────────────────────────────────── */

/**
 * VisualCanvas — Real-time simulation panel that mirrors the student's
 * code execution across all 9 missions, progressing visually as each
 * validation objective is met.
 */
export default function VisualCanvas({
  activeMissionId,
  validationDetail,
  simulationState,
  studentCode
}) {
  // Mission 1 & 2 local animation state (preserved from original)
  const [animationClass, setAnimationClass] = useState('idle');
  const [energyWidth,    setEnergyWidth]    = useState(0);
  const [shipName,       setShipName]       = useState('???');
  const [enginesActive,  setEnginesActive]  = useState(false);
  const [maneuverType,   setManeuverType]   = useState('');

  // Helper: boolean flag lookup
  const ok = (key) => validationDetail?.[key] || false;

  const isSuccess = simulationState === 'success';
  const isError   = simulationState === 'error';
  const isRunning = simulationState === 'running';

  // Mission 1 & 2 animation sync
  useEffect(() => {
    if (activeMissionId === 1) {
      if (validationDetail) {
        setShipName(validationDetail.var_nombre ? 'PyQuest-1' : '???');
        setEnergyWidth(validationDetail.var_energia ? 100 : 15);
        setEnginesActive(!!validationDetail.var_motores);
      } else {
        setShipName('???'); setEnergyWidth(0); setEnginesActive(false);
      }
      if (simulationState === 'success') setAnimationClass('launch-fly');
      else if (simulationState === 'error') setAnimationClass('launch-error');
      else setAnimationClass('idle');

    } else if (activeMissionId === 4) {
      if (simulationState === 'running') {
        setAnimationClass('dodge-evaluating');
      } else if (simulationState === 'success') {
        let type = 'MANTENER_CURSO';
        if (studentCode.includes('GIRAR_IZQUIERDA') || studentCode.includes('girar_izquierda')) type = 'GIRAR_IZQUIERDA';
        else if (studentCode.includes('REDUCIR_VELOCIDAD') || studentCode.includes('reducir_velocidad')) type = 'REDUCIR_VELOCIDAD';
        setManeuverType(type);
        setAnimationClass(`dodge-success-${type.toLowerCase()}`);
      } else if (simulationState === 'error') {
        setAnimationClass('dodge-collision');
      } else {
        setAnimationClass('idle');
      }
    }
  }, [activeMissionId, validationDetail, simulationState, studentCode]);

  const statusLabel =
    isSuccess  ? 'ONLINE - ÉXITO' :
    isRunning  ? 'ONLINE - PROCESANDO' :
    isError    ? 'ONLINE - ERROR' :
                 'ONLINE - ESPERANDO CÓDIGO';

  return (
    <div className="glass-panel canvas-panel">

      {/* ── Simulation Header ── */}
      <div className="canvas-header">
        <div className="canvas-title">Simulación en Tiempo Real</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 600 }}>
          <Activity size={14} className={isSuccess ? 'text-success' : 'text-primary'} />
          <span style={{ color: isSuccess ? 'var(--color-success)' : isError ? 'var(--color-error)' : 'var(--text-muted)', transition: 'color 0.4s' }}>
            {statusLabel}
          </span>
        </div>
      </div>

      {/* ── Scene viewport ── */}
      <div className="canvas-scene">
        <div className="space-stars" />

        {/* ────── MISSION 1: Launch pad ────── */}
        {activeMissionId === 1 && (
          <div className="scene-container" style={{ width: '100%', height: '100%', position: 'relative' }}>
            {/* Launchpad */}
            <div style={{
              position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
              width: '120px', height: '12px', background: '#475569', borderRadius: '6px',
              border: '2px solid #64748b', zIndex: 5
            }} />

            {/* Spaceship */}
            <div
              className={`spaceship ${animationClass}`}
              style={{
                bottom: '32px', left: 'calc(50% - 32px)', position: 'absolute',
                transform: animationClass === 'launch-fly' ? 'translateY(-300px)' : 'none',
                transition: animationClass === 'launch-fly' ? 'transform 3.5s cubic-bezier(0.55,0.055,0.675,0.19)' : 'all 0.5s ease'
              }}
            >
              <Rocket size={56} className="spaceship-body" style={{ color: enginesActive ? 'var(--primary-sky)' : '#64748b', transform: 'rotate(-45deg)' }} />
              {(enginesActive || animationClass === 'launch-fly') && (
                <div className="engine-fire" style={{ left: '24px', bottom: '-8px' }} />
              )}
            </div>

            {/* Dashboard */}
            <div style={{
              position: 'absolute', top: '16px', left: '16px', right: '16px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              background: 'rgba(0,0,0,0.4)', padding: '10px 14px', borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem', color: '#fff', zIndex: 30
            }}>
              <div><span style={{ color: 'var(--primary-sky)' }}>Nave:</span> {shipName}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>Energía:</span>
                <div style={{ width: '60px', height: '8px', background: '#334155', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${energyWidth}%`, height: '100%', background: energyWidth === 100 ? 'var(--color-success)' : 'var(--primary-sky)', transition: 'width 0.5s ease' }} />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>Motores:</span>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: enginesActive ? 'var(--color-success)' : 'var(--color-error)', boxShadow: enginesActive ? '0 0 8px var(--color-success)' : 'none' }} />
              </div>
            </div>

            {isSuccess && (
              <div style={{
                position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                textAlign: 'center', color: 'var(--color-success)', fontWeight: 800, fontSize: '1.2rem',
                textShadow: '0 0 10px rgba(16,185,129,0.5)', animation: 'float 3s infinite'
              }}>
                🚀 ¡DESPEGUE EXITOSO!
              </div>
            )}
          </div>
        )}

        {/* ────── MISSION 4: Asteroid dodge ────── */}
        {activeMissionId === 4 && (
          <div className="scene-container" style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
            {/* Space station goal */}
            <div className="space-station" style={{ position: 'absolute', right: '20px', top: 'calc(50% - 36px)', animation: 'float 6s ease-in-out infinite' }}>
              <Award size={64} style={{ color: '#10b981', filter: 'drop-shadow(0 0 10px rgba(16,185,129,0.5))' }} />
            </div>

            {/* Asteroid */}
            <div className="asteroid" style={{
              position: 'absolute', right: '40%', top: 'calc(50% - 24px)',
              width: '48px', height: '48px', background: '#475569',
              borderRadius: '35% 45% 30% 40%', border: '3px solid #334155',
              boxShadow: '0 0 12px rgba(0,0,0,0.6)',
              display: 'flex', justifyContent: 'center', alignItems: 'center',
              animation: animationClass === 'dodge-collision' ? 'none' : 'spin 12s linear infinite'
            }}>
              <Radio size={20} style={{ color: '#94a3b8', opacity: 0.7 }} />
            </div>

            {/* Spaceship */}
            <div className="spaceship" style={{
              position: 'absolute',
              left: animationClass.startsWith('dodge-success') ? 'calc(100% - 100px)' : '40px',
              top: animationClass === 'dodge-success-girar_izquierda' ? 'calc(50% - 90px)' : 'calc(50% - 24px)',
              transform: animationClass === 'dodge-success-girar_izquierda' ? 'rotate(15deg)' : 'rotate(45deg)',
              transition: animationClass.startsWith('dodge-success') ? 'all 3s cubic-bezier(0.25,0.8,0.25,1)' :
                          animationClass === 'dodge-collision' ? 'all 1.5s ease-in' : 'all 0.5s ease'
            }}>
              <Rocket size={48} className="spaceship-body" style={{ color: 'var(--primary-sky)', transform: 'rotate(-45deg)', animation: animationClass === 'idle' ? 'float 3s ease-in-out infinite' : 'none' }} />
              <div className="engine-fire" style={{ left: '20px', bottom: '-8px' }} />
            </div>

            {/* Sensor HUD */}
            <div style={{
              position: 'absolute', top: '16px', left: '16px',
              background: 'rgba(0,0,0,0.4)', padding: '6px 12px', borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem', color: '#fff', zIndex: 30, display: 'flex', gap: '12px'
            }}>
              <div><span style={{ color: '#f59e0b' }}>RADAR DIST:</span> 45m</div>
              {maneuverType && (
                <div><span style={{ color: 'var(--color-success)' }}>ACCION:</span> {maneuverType}</div>
              )}
            </div>

            {animationClass === 'dodge-collision' && (
              <div style={{
                position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                color: 'var(--color-error)', fontWeight: 800, gap: '8px'
              }}>
                <ShieldAlert size={40} />
                <span>¡COLISIÓN DETECTADA!</span>
              </div>
            )}
          </div>
        )}

        {/* ────── MISSION 2: Communications ────── */}
        {activeMissionId === 2 && <Mission3 ok={ok} isSuccess={isSuccess} isError={isError} />}

        {/* ────── MISSION 3: Engineering ────── */}
        {activeMissionId === 3 && <Mission4 ok={ok} isSuccess={isSuccess} isError={isError} />}

        {/* ────── MISSION 5: While / Energy ────── */}
        {activeMissionId === 5 && <Mission5 ok={ok} isSuccess={isSuccess} isError={isError} />}

        {/* ────── MISSION 6: For / Sectors ────── */}
        {activeMissionId === 6 && <Mission6 ok={ok} isSuccess={isSuccess} isError={isError} simulationState={simulationState} />}

        {/* ────── MISSION 7: Functions ────── */}
        {activeMissionId === 7 && <Mission7 ok={ok} isSuccess={isSuccess} isError={isError} />}

        {/* ────── MISSION 8: List methods ────── */}
        {activeMissionId === 8 && <Mission8 ok={ok} isSuccess={isSuccess} isError={isError} />}

        {/* ────── MISSION 9: Integration ────── */}
        {activeMissionId === 9 && <Mission9 ok={ok} isSuccess={isSuccess} isError={isError} />}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
