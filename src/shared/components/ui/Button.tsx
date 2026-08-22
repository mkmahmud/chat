'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Spinner } from './Spinner';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

// ---------------------------------------------------------------------------
// Style maps
// ---------------------------------------------------------------------------

const variantStyles: Record<Variant, string> = {
  primary:
    'bg-primary text-primary-fg hover:bg-primary-hover ' +
    'focus-visible:ring-focus-ring',

  secondary:
    'bg-secondary text-secondary-fg hover:bg-secondary-hover ' +
    'focus-visible:ring-focus-ring',

  ghost:
    'bg-transparent text-secondary-fg hover:bg-surface-hover ' +
    'focus-visible:ring-focus-ring',
};

const sizeStyles: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-5 py-2.5 text-base rounded-xl',
};

const spinnerSizes: Record<Size, number> = {
  sm: 14,
  md: 16,
  lg: 18,
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      className = '',
      children,
      ...rest
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={[
          'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          'disabled:pointer-events-none disabled:opacity-50',
          variantStyles[variant],
          sizeStyles[size],
          className,
        ].join(' ')}
        {...rest}
      >
        {loading && <Spinner size={spinnerSizes[size]} />}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
