import React, { useState, useEffect } from 'react';
import { Rocket, GraduationCap, CheckCircle2, ChevronRight, Award, AlertTriangle, BookOpen, Target, Cpu, RefreshCw, User, ShieldCheck, ArrowLeft, LogOut, Lock } from 'lucide-react';
import { missions } from './data/missions';
import { runCode, initPyodide } from './utils/PythonRunner';
import EditorConsole from './components/EditorConsole';
import VisualCanvas from './components/VisualCanvas';
import AuthScreens from './components/AuthScreens';
import ProfilePanel from './components/ProfilePanel';
import CertificationsPanel from './components/CertificationsPanel';

export default function App() {
  // Authentication states
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  // Application flow states
  const [activeMissionId, setActiveMissionId] = useState(1);
  const [activeTab, setActiveTab] = useState('theory'); // Default to theory for ABP
  const [code, setCode] = useState('');
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [pyodideLoaded, setPyodideLoaded] = useState(false);
  const [simulationState, setSimulationState] = useState('idle'); // 'idle' | 'running' | 'success' | 'error'
  const [validationDetail, setValidationDetail] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isCurrentCodeApproved, setIsCurrentCodeApproved] = useState(false);

  // Custom loader statuses
  const [loaderStatus, setLoaderStatus] = useState('Preparando cabina...');

  // Active mission object
  const activeMission = missions.find(m => m.id === activeMissionId) || missions[0];

  // Dashboard and Navigation states
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' | 'profile' | 'certifications' | 'workspace'
  const [isAuthTransitioning, setIsAuthTransitioning] = useState(false);
  const [expandedModuleId, setExpandedModuleId] = useState(1); // Módulo Básico default expanded


  // 1. Check for existing session on mount
  useEffect(() => {
    const session = localStorage.getItem('pyquest_session');
    if (session) {
      const userData = JSON.parse(session);
      setUser(userData);
      setIsLoggedIn(true);
    }
  }, []);

  // 2. Load Pyodide when user is logged in
  useEffect(() => {
    if (!isLoggedIn) return;

    const statuses = [
      "Encendiendo motores principales...",
      "Estableciendo enlace de telemetría...",
      "Descargando librerías de Python...",
      "Sincronizando coordenadas espaciales...",
      "Cargando compilador WebAssembly..."
    ];

    let intervalId = setInterval(() => {
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      setLoaderStatus(randomStatus);
    }, 1800);

    const loadEngine = async () => {
      try {
        setConsoleLogs([
          { text: "Cargando motor de Python (Pyodide) desde el CDN...", type: "info" }
        ]);
        await initPyodide((text) => {
          setConsoleLogs(prev => [...prev, { text: text, type: "output" }]);
        });
        setPyodideLoaded(true);
        setConsoleLogs([
          { text: "¡Motor de Python inicializado con éxito!", type: "success" },
          { text: "Misión cargada. Leé la teoría e intentá resolver el problema.", type: "info" }
        ]);
      } catch (err) {
        console.error(err);
        setConsoleLogs([
          { text: `Error al cargar Pyodide: ${err.message}`, type: "error" },
          { text: "Verifica tu conexión a internet o recarga la página.", type: "error" }
        ]);
      } finally {
        clearInterval(intervalId);
      }
    };

    loadEngine();

    return () => clearInterval(intervalId);
  }, [isLoggedIn]);

  // 3. Reset editor when changing missions
  useEffect(() => {
    if (!isLoggedIn) return;

    const solvedCodes = JSON.parse(localStorage.getItem(`pyquest_solved_codes_${user?.id}`) || '{}');
    const savedCode = solvedCodes[activeMissionId];
    if (savedCode !== undefined) {
      setCode(savedCode);
      setIsCurrentCodeApproved(true);
    } else {
      setCode(activeMission.starterCode);
      setIsCurrentCodeApproved(false);
    }
    setConsoleLogs([
      { text: `Misión seleccionada: ${activeMission.title}.`, type: "info" },
      { text: "Leé el panel teórico en 'Aprender' antes de programar tu solución.", type: "info" }
    ]);
    setValidationDetail(null);
    setSimulationState('idle');
    setShowSuccessModal(false);
    setActiveTab('theory'); // Reset tab to theory so they read first
  }, [activeMissionId, isLoggedIn]);

  const handleAuthSuccess = (userData) => {
    let userToSet = userData;
    // Reset progress on login for admin@gmail.com
    if (userData.email.toLowerCase() === 'admin@gmail.com') {
      userToSet = { ...userData, completedMissions: [] };
      localStorage.setItem('pyquest_session', JSON.stringify(userToSet));

      const users = JSON.parse(localStorage.getItem('pyquest_users') || '[]');
      const idx = users.findIndex(u => u.username.toLowerCase() === 'admin' || u.email.toLowerCase() === 'admin@gmail.com');
      if (idx !== -1) {
        users[idx].completedMissions = [];
        localStorage.setItem('pyquest_users', JSON.stringify(users));
      }
    }

    setUser(userToSet);
    setIsAuthTransitioning(true);
    setLoaderStatus("Estableciendo conexión cuántica con PyQuest...");

    setTimeout(() => {
      setIsAuthTransitioning(false);
      setIsLoggedIn(true);
      setCurrentView('dashboard');
    }, 2500);
  };

  const handleLogout = () => {
    localStorage.removeItem('pyquest_session');
    setUser(null);
    setIsLoggedIn(false);
    setShowProfile(false);
    setPyodideLoaded(false);
  };

  const handleUpdateUser = (updatedUserData) => {
    setUser(updatedUserData);
  };

  const handleRunCode = async () => {
    if (!pyodideLoaded || isRunning) return;

    setIsRunning(true);
    setSimulationState('running');
    setValidationDetail(null);

    setConsoleLogs([
      { text: ">>> Inicializando ejecución de Python...", type: "info" }
    ]);

    const printedLines = [];
    const captureStdout = (text) => {
      const cleaned = text.replace(/\n$/, "");
      printedLines.push(cleaned);
      setConsoleLogs(prev => [...prev, { text: cleaned, type: "output" }]);
    };

    let runResult = null;
    try {
      runResult = await runCode(code, captureStdout);

      if (!runResult.success) {
        setConsoleLogs(prev => [
          ...prev,
          { text: `Error de Ejecución:\n${runResult.error}`, type: "error" }
        ]);
        setSimulationState('error');
        return;
      }

      const pyodide = await initPyodide();
      const validation = await activeMission.validate(pyodide, printedLines, code, runResult.runGlobals);

      setValidationDetail(validation.detail);

      if (validation.success) {
        setConsoleLogs(prev => [
          ...prev,
          { text: "¡Misión Lograda! Todos los objetivos se cumplieron exitosamente.", type: "success" }
        ]);
        setSimulationState('success');
        setIsCurrentCodeApproved(true);

        // Save progression
        const updatedCompletedMissions = [...(user.completedMissions || [])];
        if (!updatedCompletedMissions.includes(activeMissionId)) {
          updatedCompletedMissions.push(activeMissionId);

          const updatedUser = { ...user, completedMissions: updatedCompletedMissions };
          setUser(updatedUser);
          localStorage.setItem('pyquest_session', JSON.stringify(updatedUser));

          const users = JSON.parse(localStorage.getItem('pyquest_users') || '[]');
          const userIdx = users.findIndex(u => u.id === user.id);
          if (userIdx !== -1) {
            users[userIdx].completedMissions = updatedCompletedMissions;
            localStorage.setItem('pyquest_users', JSON.stringify(users));
          }
        }

        // Save solved code for persistence
        const solvedCodes = JSON.parse(localStorage.getItem(`pyquest_solved_codes_${user.id}`) || '{}');
        solvedCodes[activeMissionId] = code;
        localStorage.setItem(`pyquest_solved_codes_${user.id}`, JSON.stringify(solvedCodes));

        setTimeout(() => {
          setShowSuccessModal(true);
        }, 3200);
      } else {
        setConsoleLogs(prev => [
          ...prev,
          { text: "El código corrió bien, pero algunos objetivos no se cumplieron. Revisa el panel izquierdo.", type: "error" }
        ]);
        setSimulationState('error');
      }
    } catch (err) {
      setConsoleLogs(prev => [
        ...prev,
        { text: `Error inesperado: ${err.message}`, type: "error" }
      ]);
      setSimulationState('error');
    } finally {
      if (runResult && runResult.runGlobals) {
        try {
          runResult.runGlobals.destroy();
        } catch (e) {
          console.error("Error clearing memory proxies:", e);
        }
      }
      setIsRunning(false);
    }
  };

  const handleNextMission = () => {
    setShowSuccessModal(false);
    if (activeMissionId < missions.length) {
      setActiveMissionId(prev => prev + 1);
    } else {
      setActiveMissionId(1);
    }
  };

  const handleResetCode = () => {
    setCode(activeMission.starterCode);
    setValidationDetail(null);
    setSimulationState('idle');
    setIsCurrentCodeApproved(false);
    setConsoleLogs([
      { text: `Código de la misión restablecido al estado inicial.`, type: "info" }
    ]);
  };

  if (isAuthTransitioning) {
    return (
      <div className="loading-container warp-screen">
        <div className="warp-stars"></div>
        <div className="loading-cockpit fade-in">
          <div style={{ position: 'relative', width: '150px', height: '150px' }}>
            <div className="spinner-warp" style={{ position: 'absolute', top: 0, left: 0, width: '150px', height: '150px', boxSizing: 'border-box' }}></div>
            <div className="logo-icon-warp" style={{ position: 'absolute', top: 0, left: 0, width: '150px', height: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ transform: 'rotate(-45deg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Rocket size={64} style={{ display: 'block', color: 'var(--primary-sky)' }} />
              </div>
            </div>
          </div>
          <h2 className="logo-text" style={{ fontSize: '2.6rem', marginTop: '10px' }}>Iniciando PyQuest</h2>
          <p style={{ color: 'var(--primary-sky)', fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 'bold', textShadow: '0 0 8px rgba(56,189,248,0.5)' }}>
            ¡ENTRANDO EN VELOCIDAD LUZ!
          </p>
          <div className="warp-status">
            <span>Estableciendo conexión con la cabina espacial...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <AuthScreens onAuthSuccess={handleAuthSuccess} />;
  }

  // Render Full Screen Premium Space Cabin Loader
  if (!pyodideLoaded) {
    return (
      <div className="loading-container">
        <div className="loading-cockpit">
          <div style={{ position: 'relative', width: '120px', height: '120px' }}>
            <div className="spinner" style={{ position: 'absolute', top: 0, left: 0, width: '120px', height: '120px', boxSizing: 'border-box' }}></div>
            <div className="logo-icon" style={{ position: 'absolute', top: 0, left: 0, width: '120px', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ transform: 'rotate(-45deg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Rocket size={48} style={{ display: 'block', color: 'var(--primary-sky)' }} />
              </div>
            </div>
          </div>
          <h2 className="logo-text" style={{ fontSize: '2.4rem', marginTop: '10px' }}>PyQuest</h2>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '1rem',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)',
            background: 'rgba(255,255,255,0.02)',
            padding: '10px 20px',
            borderRadius: '50px',
            border: '1px solid rgba(255,255,255,0.05)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
          }}>
            <RefreshCw size={16} className="spinner" style={{ animation: 'spin 2s linear infinite', border: 'none', width: 'auto', height: 'auto' }} />
            <span>{loaderStatus}</span>
          </div>
        </div>
      </div>
    );
  }

  const renderUserAvatar = () => {
    if (user.avatarId === 'custom' && user.avatar) {
      return (
        <img
          src={user.avatar}
          alt="Avatar"
          style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
        />
      );
    }
    const emojiMap = {
      avatar_astronaut: '🧑‍🚀',
      avatar_alien: '👽',
      avatar_robot: '🤖',
      avatar_star: '⭐'
    };
    return <span style={{ fontSize: '2rem' }}>{emojiMap[user.avatarId] || '🧑‍🚀'}</span>;
  };

  const renderDashboardModules = () => {
    // Strict completion: ALL missions in a module must be done to unlock the next
    const basicIds        = [1, 2, 3];
    const intermediateIds = [4, 5, 6];
    const isBasicComplete        = basicIds.every(id => user.completedMissions?.includes(id));
    const isIntermediateComplete  = intermediateIds.every(id => user.completedMissions?.includes(id));

    const completedCount  = user.completedMissions?.length || 0;
    const pilotRank =
      completedCount >= 9 ? 'Capitán Espacial' :
      completedCount >= 7 ? 'Coronel' :
      completedCount >= 5 ? 'Comandante' :
      completedCount >= 3 ? 'Copiloto' :
      completedCount >= 1 ? 'Piloto' : 'Cadete';

    const modules = [
      {
        id: 1,
        title: "Python para Principiantes",
        level: "Básico",
        description: "Aprende los fundamentos de Python: variables, tipos de datos, cadenas de texto formateadas y operaciones aritméticas. El punto de partida de todo programador.",
        exercises: missions.filter(m => m.level === 'básico'),
        badge: "Básico"
      },
      {
        id: 2,
        title: "Python Intermedio",
        level: "Intermedio",
        description: "Domina las estructuras condicionales (if/elif/else), los bucles while y for, y la manipulación de listas para crear programas que deciden y repiten.",
        exercises: missions.filter(m => m.level === 'intermedio'),
        badge: "Intermedio",
        locked: !isBasicComplete
      },
      {
        id: 3,
        title: "Python Experto",
        level: "Experto",
        description: "Diseñá funciones reutilizables, manipulá listas con métodos avanzados e integrá todos los conceptos en un sistema de defensa autónomo complejo.",
        exercises: missions.filter(m => m.level === 'experto'),
        badge: "Experto",
        locked: !isIntermediateComplete
      }
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'slideUp 0.5s ease-out' }}>
        <div>
          <h2 className="mission-title" style={{ fontSize: '2rem', marginBottom: '4px' }}>Módulos de Aprendizaje</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Seleccioná un módulo para ver las misiones disponibles y continuar tu entrenamiento espacial.
          </p>
        </div>

        {/* Indicators Row */}
        <div className="dashboard-indicators">
          <div className="indicator-card">
            <span className="indicator-title">Rango de Piloto</span>
            <span className="indicator-value" style={{ color: 'var(--primary-sky)', textShadow: '0 0 10px rgba(56, 189, 248, 0.3)' }}>
              {pilotRank}
            </span>
            <span className="indicator-desc">Academia de Vuelo PyQuest</span>
          </div>

          <div className="indicator-card">
            <span className="indicator-title">Misiones Completadas</span>
            <span className="indicator-value">
              {user.completedMissions?.length || 0} <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)', fontWeight: 500 }}>de {missions.length}</span>
            </span>
            <span className="indicator-desc">{Math.round(((user.completedMissions?.length || 0) / missions.length) * 100)}% de progreso general</span>
          </div>

          <div className="indicator-card">
            <span className="indicator-title">Licencias Activas</span>
            <span className="indicator-value" style={{ color: 'var(--color-success)', textShadow: '0 0 10px rgba(16,185,129,0.3)' }}>
              {user.completedMissions?.length || 0}
            </span>
            <span className="indicator-desc">Certificados listos para descarga</span>
          </div>
        </div>

        {/* Modules Curriculum Tree */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {modules.map((mod) => {
            const isExpanded = expandedModuleId === mod.id;
            const completedCount = mod.exercises.filter(ex => user.completedMissions?.includes(ex.id)).length;
            const totalCount = mod.exercises.length;
            const isCompleted = totalCount > 0 && completedCount === totalCount;

            return (
              <div
                key={mod.id}
                className="glass-panel"
                style={{
                  padding: '24px',
                  border: isExpanded ? '1px solid rgba(56, 189, 248, 0.25)' : '1px solid var(--border-glass)',
                  opacity: mod.locked ? 0.75 : 1
                }}
              >
                {/* Module Header */}
                <div
                  onClick={() => !mod.locked && setExpandedModuleId(isExpanded ? null : mod.id)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: mod.locked ? 'default' : 'pointer',
                    userSelect: 'none'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="mission-tag" style={{ margin: 0 }}>
                        {mod.level}
                      </span>
                      {isCompleted && (
                        <span className="mission-tag" style={{ margin: 0, background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
                          Completado
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                      {mod.title}
                    </h3>
                  </div>

                  {!mod.locked ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: '0.82rem', color: 'var(--text-light)' }}>
                        <span style={{ fontWeight: 'bold', color: 'var(--text-muted)' }}>
                          {completedCount} de {totalCount} misiones
                        </span>
                        <span>
                          {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}% completado
                        </span>
                      </div>
                      <ChevronRight
                        size={20}
                        style={{
                          transform: isExpanded ? 'rotate(90deg)' : 'none',
                          transition: 'transform 0.2s',
                          color: 'var(--text-light)'
                        }}
                      />
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-light)' }}>
                      <Lock size={16} />
                      <span>Bloqueado</span>
                    </div>
                  )}
                </div>

                {/* Module Expanded Details */}
                {isExpanded && !mod.locked && (
                  <div style={{
                    marginTop: '20px',
                    paddingTop: '20px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    animation: 'slideUp 0.3s ease-out'
                  }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                      {mod.description}
                    </p>

                    {/* Progress Bar */}
                    <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '10px', overflow: 'hidden' }}>
                      <div style={{
                        width: `${(completedCount / totalCount) * 100}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, var(--primary-deep), var(--primary-sky))',
                        boxShadow: '0 0 8px var(--primary-sky)'
                      }}></div>
                    </div>

                    {/* Curriculum Lessons Tree */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
                      {mod.exercises.map((ex) => {
                        const exCompleted = user.completedMissions?.includes(ex.id);
                        return (
                          <div
                            key={ex.id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              background: 'rgba(255, 255, 255, 0.01)',
                              border: '1px solid rgba(255, 255, 255, 0.03)',
                              padding: '14px 18px',
                              borderRadius: '12px',
                              transition: 'all 0.2s'
                            }}
                            className="curriculum-item"
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{
                                color: exCompleted ? 'var(--color-success)' : 'var(--text-light)',
                                display: 'flex',
                                alignItems: 'center'
                              }}>
                                {exCompleted ? (
                                  <ShieldCheck size={22} style={{ filter: 'drop-shadow(0 0 4px rgba(16, 185, 129, 0.2))' }} />
                                ) : (
                                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: '2px solid rgba(255, 255, 255, 0.15)' }}></div>
                                )}
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                                  {ex.title}
                                </span>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                                  {ex.tagline}
                                </span>
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <span className="mission-tag" style={{ margin: 0, fontSize: '0.7rem', background: 'rgba(255, 255, 255, 0.02)', color: 'var(--text-light)', border: '1px solid rgba(255,255,255,0.05)' }}>
                                Teoría
                              </span>
                              <span className="mission-tag" style={{ margin: 0, fontSize: '0.7rem', background: 'rgba(56, 189, 248, 0.05)', color: 'var(--primary-sky)', border: '1px solid rgba(56,189,248,0.15)' }}>
                                Desafío ABP
                              </span>

                              <button
                                onClick={() => {
                                  setActiveMissionId(ex.id);
                                  const solvedCodes = JSON.parse(localStorage.getItem(`pyquest_solved_codes_${user?.id}`) || '{}');
                                  const savedCode = solvedCodes[ex.id];
                                  if (savedCode !== undefined) {
                                    setCode(savedCode);
                                    setIsCurrentCodeApproved(true);
                                  } else {
                                    setCode(ex.starterCode);
                                    setIsCurrentCodeApproved(false);
                                  }
                                  setValidationDetail(null);
                                  setSimulationState('idle');
                                  setActiveTab('theory'); // Start with theory tab
                                  setCurrentView('workspace');
                                }}
                                style={{
                                  border: 'none',
                                  background: exCompleted ? 'rgba(255, 255, 255, 0.05)' : 'var(--primary-deep)',
                                  color: 'white',
                                  padding: '8px 14px',
                                  borderRadius: '8px',
                                  fontSize: '0.8rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                  marginLeft: '12px',
                                  transition: 'all 0.2s',
                                  boxShadow: exCompleted ? 'none' : '0 4px 10px rgba(2, 132, 199, 0.2)'
                                }}
                                className="curriculum-run-btn"
                              >
                                {exCompleted ? 'Repetir Misión' : 'Iniciar Misión'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* Workspace View (Fullscreen Layout with Header) */}
      {currentView === 'workspace' ? (
        <>
          {/* Header */}
          <header className="app-header">
            <div className="logo-container">
              <Rocket className="logo-icon" size={28} />
              <h1 className="logo-text">PyQuest</h1>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <button
                onClick={() => setCurrentView('dashboard')}
                style={{
                  border: 'none',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: 'var(--text-main)',
                  padding: '8px 16px',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  border: '1px solid var(--border-glass)',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.3)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                  e.currentTarget.style.borderColor = 'var(--border-glass)';
                }}
              >
                <ArrowLeft size={16} />
                <span>Volver a Módulos</span>
              </button>

              <button
                onClick={() => setCurrentView('profile')}
                style={{
                  border: 'none',
                  background: 'rgba(255, 255, 255, 0.05)',
                  boxShadow: 'var(--glass-shadow)',
                  borderRadius: '20px',
                  padding: '6px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  color: 'var(--text-main)',
                  border: '1px solid var(--border-glass)',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{
                  width: '30px',
                  height: '30px',
                  background: 'rgba(56, 189, 248, 0.1)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden'
                }}>
                  {renderUserAvatar()}
                </div>
                <span>{user.username}</span>
              </button>
            </div>
          </header>

          {/* Main Workspace Area (Separates Theory vs Practice) */}
          <main className="main-layout" key={activeMissionId} style={activeTab === 'theory' ? { gridTemplateColumns: '1fr' } : {}}>

            {/* Left Workspace Column */}
            <div className="left-column fade-in-slide" style={activeTab === 'theory' ? { maxWidth: '800px', margin: '0 auto', width: '100%' } : {}}>

              <div className="glass-panel mission-panel">
                {/* Tabs Header */}
                <div className="tabs-header">
                  <button
                    className={`tab-link ${activeTab === 'theory' ? 'active' : ''}`}
                    onClick={() => setActiveTab('theory')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <BookOpen size={16} />
                      <span>1. Bitácora de Aprendizaje</span>
                    </div>
                  </button>
                  <button
                    className={`tab-link ${activeTab === 'problem' ? 'active' : ''}`}
                    onClick={() => setActiveTab('problem')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Target size={16} />
                      <span>2. El Desafío</span>
                    </div>
                  </button>
                </div>

                {/* TAB CONTENT: THEORY ONLY */}
                {activeTab === 'theory' && (
                  <div className="theory-box fade-in-slide">
                    <span className="mission-tag">Módulo {activeMission.level}</span>
                    <h2 className="mission-title">{activeMission.title}</h2>
                    <div dangerouslySetInnerHTML={{ __html: activeMission.theory }} />
                    <button
                      className="next-mission-btn"
                      style={{ marginTop: '24px', padding: '12px 24px', fontSize: '1rem' }}
                      onClick={() => setActiveTab('problem')}
                    >
                      <span>Entendido, ir al Desafío</span>
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}

                {/* TAB CONTENT: PRACTICE (PROBLEM & CHECKLIST) */}
                {activeTab === 'problem' && (
                  <div className="fade-in-slide">
                    <span className="mission-tag">Desafío ABP</span>
                    <h2 className="mission-title">{activeMission.title}</h2>

                    <div className="abp-box">
                      <div className="abp-title">
                        <AlertTriangle size={16} />
                        <span>Contexto del Problema</span>
                      </div>
                      <p className="abp-text" dangerouslySetInnerHTML={{ __html: activeMission.problem }} />
                    </div>

                    <p className="mission-description" style={{ fontWeight: 700 }} dangerouslySetInnerHTML={{ __html: `🎯 ${activeMission.challenge}` }} />

                    {/* Objectives Checklist */}
                    <div className="objective-list">
                      {activeMission.objectives.map((obj) => {
                        const isCompleted = validationDetail ? validationDetail[obj.id] : false;
                        return (
                          <div key={obj.id} className="objective-item">
                            <CheckCircle2
                              size={18}
                              className="objective-checkbox"
                              style={{
                                color: isCompleted ? 'var(--color-success)' : 'var(--text-light)',
                                fill: isCompleted ? 'rgba(16, 185, 129, 0.1)' : 'none'
                              }}
                            />
                            <span
                              style={{
                                color: isCompleted ? 'var(--text-light)' : 'var(--text-main)',
                                textDecoration: isCompleted ? 'line-through' : 'none',
                                transition: 'all 0.3s ease'
                              }}
                              dangerouslySetInnerHTML={{ __html: obj.text }}
                            />
                          </div>
                        );
                      })}
                    </div>

                    {/* Botones de navegación desbloqueables */}
                    {(() => {
                      return (
                        <div style={{
                          display: 'flex',
                          gap: '12px',
                          marginTop: '24px',
                          paddingTop: '16px',
                          borderTop: '1px solid rgba(255,255,255,0.05)',
                          alignItems: 'center'
                        }}>
                          <button
                            disabled={!isCurrentCodeApproved}
                            onClick={handleNextMission}
                            style={{
                              flex: 1,
                              background: isCurrentCodeApproved ? 'var(--primary-deep)' : 'rgba(255, 255, 255, 0.02)',
                              border: isCurrentCodeApproved ? 'none' : '1px solid rgba(255, 255, 255, 0.05)',
                              color: isCurrentCodeApproved ? 'white' : 'var(--text-light)',
                              padding: '10px 16px',
                              borderRadius: '10px',
                              fontWeight: 700,
                              fontSize: '0.82rem',
                              cursor: isCurrentCodeApproved ? 'pointer' : 'not-allowed',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              transition: 'all 0.2s',
                              opacity: isCurrentCodeApproved ? 1 : 0.4
                            }}
                            onMouseOver={(e) => {
                              if (isCurrentCodeApproved) {
                                e.currentTarget.style.background = 'var(--primary-hover)';
                              }
                            }}
                            onMouseOut={(e) => {
                              if (isCurrentCodeApproved) {
                                e.currentTarget.style.background = 'var(--primary-deep)';
                              }
                            }}
                          >
                            <span>Siguiente Misión 🚀</span>
                          </button>

                          <button
                            onClick={() => setCurrentView('dashboard')}
                            style={{
                              flex: 1.2,
                              background: 'rgba(255, 255, 255, 0.03)',
                              border: '1px solid rgba(255, 255, 255, 0.12)',
                              color: 'var(--text-main)',
                              padding: '10px 16px',
                              borderRadius: '10px',
                              fontWeight: 700,
                              fontSize: '0.82rem',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              transition: 'all 0.2s',
                              opacity: 1
                            }}
                            onMouseOver={(e) => {
                              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                              e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.3)';
                            }}
                            onMouseOut={(e) => {
                              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                            }}
                          >
                            <GraduationCap size={14} />
                            <span>Ver Progreso en Dashboard</span>
                          </button>
                        </div>
                      )
                    })()}
                  </div>
                )}
              </div>

              {/* Simulation Visual Canvas (Only in practice mode) */}
              {activeTab === 'problem' && (
                <VisualCanvas
                  activeMissionId={activeMissionId}
                  validationDetail={validationDetail}
                  simulationState={simulationState}
                  studentCode={code}
                />
              )}
            </div>

            {/* Right Column (Editor & Console) - Only in practice mode */}
            {activeTab === 'problem' && (
              <div className="right-column fade-in-slide">
                <EditorConsole
                  code={code}
                  setCode={setCode}
                  onRun={handleRunCode}
                  onReset={handleResetCode}
                  consoleLogs={consoleLogs}
                  isRunning={isRunning}
                  pyodideLoaded={pyodideLoaded}
                  activeMission={activeMission}
                />
              </div>
            )}
          </main>
        </>
      ) : (
        /* Dashboard / Sidebar Navigation Layout */
        <div className="dashboard-container">

          {/* Left Sidebar */}
          <aside className="sidebar">
            <div className="sidebar-profile">
              <div style={{
                width: '64px',
                height: '64px',
                background: 'rgba(56, 189, 248, 0.15)',
                color: 'var(--primary-sky)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid var(--primary-sky)',
                boxShadow: '0 4px 14px rgba(56, 189, 248, 0.2)',
                fontSize: '2rem',
                overflow: 'hidden',
                marginBottom: '8px'
              }}>
                {renderUserAvatar()}
              </div>
              <div className="sidebar-username">{user.username}</div>
              <span className="sidebar-rank">
                {(() => {
                  const n = user.completedMissions?.length || 0;
                  return n >= 9 ? 'Capitán Espacial' :
                         n >= 7 ? 'Coronel Espacial' :
                         n >= 5 ? 'Comandante Espacial' :
                         n >= 3 ? 'Copiloto de Vuelo' :
                         n >= 1 ? 'Piloto Novato' : 'Cadete Espacial';
                })()}
              </span>

              {/* Mini Insignias de Reconocimiento */}
              <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '6px', width: '100%' }}>
                {[1, 2, 3].every(id => user.completedMissions?.includes(id)) && (
                  <span style={{
                    fontSize: '0.62rem',
                    fontWeight: 'bold',
                    color: '#38bdf8',
                    background: 'rgba(56, 189, 248, 0.08)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    padding: '2px 8px',
                    borderRadius: '50px',
                    boxShadow: '0 0 8px rgba(56, 189, 248, 0.15)'
                  }}>
                    🎖️ Pionero de Órbita
                  </span>
                )}
                {[4, 5, 6].every(id => user.completedMissions?.includes(id)) && (
                  <span style={{
                    fontSize: '0.62rem',
                    fontWeight: 'bold',
                    color: '#10b981',
                    background: 'rgba(16, 185, 129, 0.08)',
                    border: '1px solid rgba(16, 185, 129, 0.25)',
                    padding: '2px 8px',
                    borderRadius: '50px',
                    boxShadow: '0 0 8px rgba(16, 185, 129, 0.15)'
                  }}>
                    🛡️ Navegante
                  </span>
                )}
                {[7, 8, 9].every(id => user.completedMissions?.includes(id)) && (
                  <span style={{
                    fontSize: '0.62rem',
                    fontWeight: 'bold',
                    color: '#a78bfa',
                    background: 'rgba(167, 139, 250, 0.08)',
                    border: '1px solid rgba(167, 139, 250, 0.25)',
                    padding: '2px 8px',
                    borderRadius: '50px',
                    boxShadow: '0 0 8px rgba(167, 139, 250, 0.15)'
                  }}>
                    👑 Comandante Estelar
                  </span>
                )}
              </div>
            </div>

            <nav className="sidebar-menu">
              <button
                className={`sidebar-menu-item ${currentView === 'dashboard' ? 'active' : ''}`}
                onClick={() => setCurrentView('dashboard')}
              >
                <GraduationCap size={18} />
                <span>Módulos de Aprendizaje</span>
              </button>

              <button
                className={`sidebar-menu-item ${currentView === 'profile' ? 'active' : ''}`}
                onClick={() => setCurrentView('profile')}
              >
                <User size={18} />
                <span>Mi Perfil</span>
              </button>

              <button
                className={`sidebar-menu-item ${currentView === 'certifications' ? 'active' : ''}`}
                onClick={() => setCurrentView('certifications')}
              >
                <Award size={18} />
                <span>Certificaciones</span>
              </button>
            </nav>

            {/* Sidebar Footer */}
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Progress Summary */}
              <div style={{
                background: 'rgba(255,255,255,0.02)',
                padding: '12px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.05)',
                fontSize: '0.8rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '6px' }}>
                  <span>Progreso de Misiones</span>
                  <span style={{ fontWeight: 'bold' }}>{user.completedMissions?.length || 0} / {missions.length}</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${((user.completedMissions?.length || 0) / missions.length) * 100}%`,
                    height: '100%',
                    background: 'var(--primary-sky)',
                    borderRadius: '10px',
                    boxShadow: '0 0 8px var(--primary-sky)'
                  }}></div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="sidebar-logout-btn"
              >
                <LogOut size={16} />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          </aside>

          {/* Main Panel Content Area */}
          <main className="dashboard-content">
            {currentView === 'dashboard' && renderDashboardModules()}
            {currentView === 'profile' && (
              <div style={{ animation: 'slideUp 0.5s ease-out' }}>
                <h2 className="mission-title" style={{ fontSize: '2rem', marginBottom: '4px' }}>Mi Perfil</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px' }}>
                  Personalizá los datos de tu credencial espacial.
                </p>
                <ProfilePanel
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  onLogout={handleLogout}
                  onClose={() => setCurrentView('dashboard')}
                  isInline={true}
                />
              </div>
            )}
            {currentView === 'certifications' && (
              <CertificationsPanel
                user={user}
                onBack={() => setCurrentView('dashboard')}
              />
            )}
          </main>
        </div>
      )}

      {/* Success Modal Popup */}
      {showSuccessModal && (
        <div className="modal-overlay" style={{ zIndex: 110 }}>
          <div className="modal-content">
            <div className="success-badge">
              <Award size={48} />
            </div>
            <h3 className="modal-title">¡Misión Lograda!</h3>
            <p className="modal-text" style={{ fontSize: '0.95rem' }}>
              ¡Felicitaciones! Escribiste el código de Python correcto y superaste este problema de la misión espacial.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', marginTop: '16px' }}>
              <button
                className="next-mission-btn"
                onClick={handleNextMission}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <span>Siguiente Misión 🚀</span>
                <ChevronRight size={18} />
              </button>

              <button
                onClick={() => {
                  handleNextMission();
                  setCurrentView('dashboard');
                }}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: 'var(--text-main)',
                  padding: '12px 24px',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.25s'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.3)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                }}
              >
                <GraduationCap size={16} />
                <span>Ver Progreso en Dashboard</span>
              </button>

              <button
                onClick={() => setShowSuccessModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '8px',
                  transition: 'color 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.color = 'var(--text-light)'}
                onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                Permanecer en esta Misión (Revisar Código)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
