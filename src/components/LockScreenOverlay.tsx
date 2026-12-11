import { useState } from 'react';
import { Lock } from 'lucide-react';

interface LockScreenOverlayProps {
  locked: boolean;
  expectedPin: string;
  doctorName: string;
  onUnlock: () => void;
}

export function LockScreenOverlay({
  locked,
  expectedPin,
  doctorName,
  onUnlock,
}: LockScreenOverlayProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!locked) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === expectedPin) {
      setPin('');
      setError('');
      onUnlock();
    } else {
      setError('PIN-kod notoʻgʻri. Qayta urinib koʻring.');
      setPin('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/95 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Terminal qulfi"
    >
      <div className="w-full max-w-sm rounded-xl border border-slate-700 bg-white p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              MGM MedKarta terminal qulflangan
            </h2>
            <p className="text-xs text-slate-500">{doctorName}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="unlock-pin-input"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Kirish uchun 4 xonali PIN-kodni kiriting (boshlangʻich: 1234)
            </label>
            <input
              id="unlock-pin-input"
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={4}
              value={pin}
              onChange={(e) => {
                setError('');
                setPin(e.target.value.replace(/\D/g, ''));
              }}
              placeholder="••••"
              className="h-11 w-full rounded-lg border border-slate-200 px-4 text-center font-mono text-lg tracking-[0.5em] text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600">{error}</p>
          )}

          <button
            type="submit"
            className="h-10 w-full rounded-lg bg-teal-700 text-sm font-medium text-white hover:bg-teal-800"
          >
            Qulfdan ochish
          </button>
        </form>
      </div>
    </div>
  );
}
