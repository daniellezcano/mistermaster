'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; background: #060818; }

  .mm-page {
    display: grid;
    grid-template-columns: 55% 45%;
    min-height: 100vh;
    font-family: 'Inter', system-ui, sans-serif;
  }

  /* ── PANEL IZQUIERDO ── */
  .mm-brand {
    position: relative;
    background: linear-gradient(150deg, #060818 0%, #0C0A28 55%, #130835 100%);
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 72px 64px;
    overflow: hidden;
    border-right: 1px solid rgba(123, 63, 228, 0.15);
  }

  .mm-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(90px);
    pointer-events: none;
  }
  .mm-orb-purple  { width: 520px; height: 520px; background: rgba(123,63,228,0.38);  top: -200px; right: -160px; }
  .mm-orb-magenta { width: 340px; height: 340px; background: rgba(201,68,232,0.18);  bottom: -80px; left: -60px; }
  .mm-orb-cyan    { width: 180px; height: 180px; background: rgba(0,217,255,0.1);    bottom: 35%; right: 18%; }

  .mm-logo-pre {
    font-size: 0.67rem;
    font-weight: 600;
    letter-spacing: 4px;
    color: #6B5FAA;
    text-transform: uppercase;
    margin-bottom: 14px;
  }

  .mm-logo-mister {
    font-family: 'Syne', system-ui, sans-serif;
    font-size: 3.4rem;
    font-weight: 800;
    color: #E0E0FF;
    line-height: 1;
    letter-spacing: -1px;
  }

  .mm-logo-master {
    font-family: 'Syne', system-ui, sans-serif;
    font-size: 3.4rem;
    font-weight: 800;
    background: linear-gradient(90deg, #9B6FFF, #C944E8, #FF3C7E);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1.1;
    letter-spacing: -1px;
  }

  .mm-logo-tab {
    font-family: 'Syne', system-ui, sans-serif;
    font-size: 0.9rem;
    font-weight: 700;
    letter-spacing: 6px;
    color: rgba(224,224,255,0.2);
    margin-top: 6px;
    text-transform: uppercase;
  }

  .mm-tagline {
    margin-top: 22px;
    font-size: 0.95rem;
    color: #4A4A6A;
    line-height: 1.8;
    max-width: 320px;
  }

  /* Mini kanban decorativo */
  .mm-kanban {
    margin-top: 52px;
    display: flex;
    gap: 10px;
    position: relative;
    z-index: 1;
    transform: perspective(900px) rotateY(-8deg) rotateX(4deg);
    transform-origin: left center;
    max-width: 360px;
  }

  .mm-kcol {
    flex: 1;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(123,63,228,0.2);
    border-radius: 10px;
    padding: 10px 8px;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .mm-kcol-head {
    display: flex;
    align-items: center;
    gap: 6px;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    margin-bottom: 2px;
  }

  .mm-kcol-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
  .dot-purple  { background: #9B6FFF; box-shadow: 0 0 6px rgba(155,111,255,0.9); }
  .dot-yellow  { background: #FFB84D; box-shadow: 0 0 6px rgba(255,184,77,0.9); }
  .dot-green   { background: #3DFFA0; box-shadow: 0 0 6px rgba(61,255,160,0.9); }

  .mm-kcol-label {
    font-size: 0.57rem;
    font-weight: 600;
    color: #444466;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mm-ktask {
    height: 26px;
    border-radius: 5px;
    background: rgba(255,255,255,0.04);
    border-left: 2px solid;
    position: relative;
    overflow: hidden;
  }
  .mm-ktask::after {
    content: '';
    position: absolute;
    top: 50%; left: 10px;
    transform: translateY(-50%);
    height: 3px;
    width: 50px;
    border-radius: 2px;
    background: rgba(255,255,255,0.08);
  }
  .mm-ktask.s::after { width: 30px; }
  .mm-ktask.l::after { width: 65px; }
  .mm-ktask.v-purple  { border-left-color: #9B6FFF; }
  .mm-ktask.v-magenta { border-left-color: #C944E8; }
  .mm-ktask.v-pink    { border-left-color: #FF3C7E; }
  .mm-ktask.v-cyan    { border-left-color: #00D9FF; }
  .mm-ktask.v-green   { border-left-color: #3DFFA0; }

  /* ── PANEL DERECHO ── */
  .mm-form-panel {
    background: #040612;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px 40px;
  }

  .mm-form-card { width: 100%; max-width: 380px; }

  .mm-eyebrow {
    font-size: 0.67rem;
    font-weight: 600;
    letter-spacing: 3px;
    color: #7B5FCC;
    text-transform: uppercase;
    margin-bottom: 10px;
  }

  .mm-title {
    font-family: 'Syne', system-ui, sans-serif;
    font-size: 1.85rem;
    font-weight: 700;
    color: #E0E0FF;
    margin-bottom: 6px;
    line-height: 1.2;
  }

  .mm-subtitle {
    font-size: 0.87rem;
    color: #3A3A5A;
    margin-bottom: 36px;
    line-height: 1.5;
  }

  .mm-field { margin-bottom: 18px; }

  .mm-field label {
    display: block;
    font-size: 0.77rem;
    font-weight: 500;
    color: #6666AA;
    letter-spacing: 0.4px;
    margin-bottom: 7px;
  }

  .mm-input {
    width: 100%;
    background: rgba(255,255,255,0.025);
    border: 1px solid rgba(123,63,228,0.2);
    border-radius: 10px;
    padding: 12px 16px;
    font-size: 0.9rem;
    color: #E0E0FF;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
    font-family: inherit;
  }
  .mm-input:focus {
    border-color: #7B3FE4;
    background: rgba(123,63,228,0.07);
    box-shadow: 0 0 0 3px rgba(123,63,228,0.12);
  }
  .mm-input::placeholder { color: #1E1E38; }

  .mm-error {
    background: rgba(255,60,126,0.07);
    border: 1px solid rgba(255,60,126,0.22);
    border-radius: 8px;
    padding: 10px 14px;
    font-size: 0.82rem;
    color: #FF7BAA;
    margin-bottom: 18px;
    line-height: 1.4;
  }

  .mm-btn {
    width: 100%;
    padding: 14px;
    background: linear-gradient(90deg, #7B3FE4 0%, #C944E8 55%, #FF3C7E 100%);
    border: none;
    border-radius: 10px;
    color: #fff;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    letter-spacing: 0.3px;
    font-family: inherit;
    margin-top: 6px;
    transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
  }
  .mm-btn:hover:not(:disabled) {
    opacity: 0.88;
    transform: translateY(-1px);
    box-shadow: 0 8px 32px rgba(123,63,228,0.38);
  }
  .mm-btn:active:not(:disabled) { transform: translateY(0); }
  .mm-btn:disabled { opacity: 0.4; cursor: not-allowed; }

  .mm-switch {
    text-align: center;
    margin-top: 24px;
    font-size: 0.83rem;
    color: #2A2A44;
  }
  .mm-switch-btn {
    background: none;
    border: none;
    color: #9B6FFF;
    cursor: pointer;
    font-size: 0.83rem;
    font-weight: 500;
    padding: 0;
    font-family: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
    transition: color 0.2s;
  }
  .mm-switch-btn:hover { color: #BFA0FF; }

  @media (max-width: 768px) {
    .mm-page { grid-template-columns: 1fr; }
    .mm-brand {
      padding: 52px 32px 40px;
      align-items: center;
      text-align: center;
      min-height: auto;
    }
    .mm-logo-mister, .mm-logo-master { font-size: 2.6rem; }
    .mm-tagline { max-width: 100%; margin: 16px auto 0; }
    .mm-kanban { display: none; }
    .mm-form-panel { padding: 40px 24px 60px; }
  }
`;

export default function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode]         = useState<'signin' | 'signup'>('signin');
  const [error, setError]       = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);

  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } =
      mode === 'signin'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

    setLoading(false);

    if (error) { setError(error.message); return; }
    window.location.href = '/dashboard';
  }

  function toggleMode() {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    setError(null);
  }

  return (
    <>
      {/* Fuentes */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Inter:wght@400;500;600&display=swap"
        rel="stylesheet"
      />
      <style>{css}</style>

      <div className="mm-page">

        {/* ── IZQUIERDA: Marca ── */}
        <div className="mm-brand">
          <div className="mm-orb mm-orb-purple" />
          <div className="mm-orb mm-orb-magenta" />
          <div className="mm-orb mm-orb-cyan" />

          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className="mm-logo-pre">Tu sistema operativo personal</div>
            <div className="mm-logo-mister">MISTER</div>
            <div className="mm-logo-master">MASTER</div>
            <div className="mm-logo-tab">— TAB</div>
            <p className="mm-tagline">
              Tareas, metas, gastos, entrenamiento y recetas.<br />
              Todo en un solo tablero, hecho para vos.
            </p>
          </div>

          {/* Mini tablero decorativo */}
          <div className="mm-kanban" aria-hidden="true">
            <div className="mm-kcol">
              <div className="mm-kcol-head">
                <div className="mm-kcol-dot dot-purple" />
                <span className="mm-kcol-label">Por hacer</span>
              </div>
              <div className="mm-ktask v-purple" />
              <div className="mm-ktask v-magenta s" />
              <div className="mm-ktask v-purple l" />
            </div>
            <div className="mm-kcol">
              <div className="mm-kcol-head">
                <div className="mm-kcol-dot dot-yellow" />
                <span className="mm-kcol-label">En curso</span>
              </div>
              <div className="mm-ktask v-pink l" />
              <div className="mm-ktask v-cyan s" />
            </div>
            <div className="mm-kcol">
              <div className="mm-kcol-head">
                <div className="mm-kcol-dot dot-green" />
                <span className="mm-kcol-label">Hecho</span>
              </div>
              <div className="mm-ktask v-green" />
              <div className="mm-ktask v-cyan s" />
            </div>
          </div>
        </div>

        {/* ── DERECHA: Formulario ── */}
        <div className="mm-form-panel">
          <div className="mm-form-card">
            <div className="mm-eyebrow">Acceso</div>
            <h1 className="mm-title">
              {mode === 'signin' ? 'Bienvenido de vuelta' : 'Crear tu cuenta'}
            </h1>
            <p className="mm-subtitle">
              {mode === 'signin'
                ? 'Ingresá tus datos para continuar'
                : 'Completá tus datos para empezar'}
            </p>

            <form onSubmit={handleSubmit}>
              <div className="mm-field">
                <label htmlFor="email">Correo electrónico</label>
                <input
                  id="email"
                  className="mm-input"
                  type="email"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="mm-field">
                <label htmlFor="password">Contraseña</label>
                <input
                  id="password"
                  className="mm-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                />
              </div>

              {error && <div className="mm-error">{error}</div>}

              <button className="mm-btn" type="submit" disabled={loading}>
                {loading
                  ? 'Un momento...'
                  : mode === 'signin' ? 'Entrar' : 'Crear cuenta'}
              </button>
            </form>

            <div className="mm-switch">
              {mode === 'signin' ? '¿No tenés cuenta? ' : '¿Ya tenés cuenta? '}
              <button type="button" className="mm-switch-btn" onClick={toggleMode}>
                {mode === 'signin' ? 'Crear una nueva' : 'Iniciar sesión'}
              </button>
            </div>
          </div>
        </div>

      </div>
    </>
  );
}
