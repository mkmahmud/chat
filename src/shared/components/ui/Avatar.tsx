type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps {
  name: string;
  size?: AvatarSize;
  className?: string;
}

const sizeStyles: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
};

/**
 * Derive up to two initials from a name string.
 * e.g. "John Doe" → "JD", "Alice" → "A"
 */
function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function Avatar({ name, size = 'md', className = '' }: AvatarProps) {
  return (
    <span
      className={[
        'inline-flex shrink-0 items-center justify-center font-bold select-none',
        'bg-secondary text-primary border border-border',
        'rounded-full',
        sizeStyles[size],
        className,
      ].join(' ')}
      aria-label={name}
    >
      {getInitials(name)}
    </span>
  );
}
