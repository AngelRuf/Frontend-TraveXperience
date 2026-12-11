/**
 * components/Captcha.jsx
 * -----------------------------------------------------------------------
 * Verificación anti-bot simple y autocontenida (un reto aritmético), para
 * no depender de una API key externa que todavía no tenemos configurada.
 *
 * Si más adelante Anthropic... perdón, si el equipo consigue un sitekey de
 * Google reCAPTCHA, este componente se puede reemplazar por el widget
 * oficial sin tocar los formularios que lo usan: ambos exponen la misma
 * prop `onVerify(boolean)`.
 * -----------------------------------------------------------------------
 */

import { useState, useCallback, useEffect } from 'react';

function generateChallenge() {
  const a = Math.floor(Math.random() * 8) + 1;
  const b = Math.floor(Math.random() * 8) + 1;
  const ops = ['+', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  const answer = op === '+' ? a + b : a * b;
  return { a, b, op, answer };
}

function Captcha({ onVerify, resetSignal }) {
  const [challenge, setChallenge] = useState(generateChallenge);
  const [value, setValue] = useState('');
  const [status, setStatus] = useState('pending'); // 'pending' | 'ok' | 'error'

  const refresh = useCallback(() => {
    setChallenge(generateChallenge());
    setValue('');
    setStatus('pending');
    if (onVerify) onVerify(false);
  }, [onVerify]);

  // Permite que el formulario padre pida un nuevo reto (ej. tras un envío fallido).
  useEffect(() => {
    if (resetSignal !== undefined) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  const handleChange = (e) => {
    const raw = e.target.value.replace(/[^\d-]/g, '');
    setValue(raw);
    const isCorrect = raw !== '' && Number(raw) === challenge.answer;
    setStatus(raw === '' ? 'pending' : isCorrect ? 'ok' : 'error');
    if (onVerify) onVerify(isCorrect);
  };

  return (
    <div
      className={`flex w-full min-w-0 flex-col gap-3 rounded-xl border border-solid px-3 py-3 transition-colors sm:px-4 ${
        status === 'ok'
          ? 'border-green-500/60 bg-green-500/5'
          : status === 'error'
          ? 'border-error/60 bg-error/5'
          : 'border-outline-variant bg-surface-container-lowest'
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="material-symbols-outlined shrink-0 text-[20px] text-on-surface-variant">shield_person</span>
        <span className="min-w-0 text-xs font-semibold leading-snug text-on-surface sm:text-sm">
          Verifica que eres humano
        </span>
      </div>
      <div className="flex items-center gap-2 pl-7">
        <label htmlFor="captcha-answer" className="text-sm font-semibold leading-snug text-on-surface">
          {challenge.a} {challenge.op} {challenge.b} =
        </label>
        <input
          id="captcha-answer"
          type="text"
          inputMode="numeric"
          value={value}
          onChange={handleChange}
          className="w-16 shrink-0 border-b-2 border-solid border-outline-variant bg-transparent py-1 text-center text-sm font-bold text-on-surface outline-none focus:border-primary"
          aria-label="Respuesta de verificación"
        />
        {status === 'ok' && <span className="material-symbols-outlined shrink-0 text-[20px] text-green-600">check_circle</span>}
        {status === 'error' && <span className="material-symbols-outlined shrink-0 text-[20px] text-error">cancel</span>}
        <button
          type="button"
          onClick={refresh}
          title="Generar otro reto"
          aria-label="Generar otro reto de verificación"
          className="ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-none bg-transparent p-0 text-on-surface-variant/60 transition-colors hover:text-primary dark:text-slate-400 dark:hover:text-white sm:ml-0"
        >
          <span className="material-symbols-outlined text-[18px]">refresh</span>
        </button>
      </div>
    </div>
  );
}

export default Captcha;
