'use client';

import { useState, type FormEvent } from 'react';
import { useLogin } from '../hooks/useLogin';
import { Button } from '@/shared/components/ui/Button';
import { ApiError } from '@/lib/api/client';

export function LoginForm() {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const { login, isLoading, error, reset } = useLogin();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const trimmedPhone = phone.trim();
    const trimmedName = name.trim();

    if (!trimmedPhone || !trimmedName) return;

    reset();
    login({ phone: trimmedPhone, name: trimmedName });
  }

  const errorMessage = error
    ? error instanceof ApiError
      ? error.message
      : 'Something went wrong. Please try again.'
    : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-5 w-full max-w-sm">
      <div className="space-y-1.5">
        <label
          htmlFor="phone"
          className="block text-sm font-medium text-text-primary"
        >
          Phone number
        </label>
        <input
          id="phone"
          type="tel"
          placeholder="+1234567890"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          disabled={isLoading}
          required
          className={[
            'w-full border border-border-input bg-surface px-4 py-2.5 text-sm text-text-primary rounded-xl',
            'placeholder:text-text-muted transition-all',
            'focus:border-border-focus focus:ring-2 focus:ring-focus-ring/30',
            'disabled:cursor-not-allowed disabled:opacity-60',
          ].join(' ')}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="name"
          className="block text-sm font-medium text-text-primary"
        >
          Your name
        </label>
        <input
          id="name"
          type="text"
          placeholder="Ada Lovelace"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isLoading}
          required
          className={[
            'w-full border border-border-input bg-surface px-4 py-2.5 text-sm text-text-primary rounded-xl',
            'placeholder:text-text-muted transition-all',
            'focus:border-border-focus focus:ring-2 focus:ring-focus-ring/30',
            'disabled:cursor-not-allowed disabled:opacity-60',
          ].join(' ')}
        />
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-error-border bg-error-bg px-4 py-3 text-sm text-error-text"
        >
          {errorMessage}
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={isLoading}
        disabled={!phone.trim() || !name.trim()}
        className="w-full"
      >
        {isLoading ? 'Signing in…' : 'Sign in'}
      </Button>

      <p className="text-center text-xs text-text-muted">
        New number? No worries — an account is created automatically.
      </p>
    </form>
  );
}
