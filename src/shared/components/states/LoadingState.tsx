import { Spinner } from '../ui/Spinner';

export interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message }: LoadingStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8">
      {/* Spinner inherits currentColor — primary brand color */}
      <Spinner size={32} className="text-primary" />
      {message && (
        <p className="text-sm text-text-muted">{message}</p>
      )}
    </div>
  );
}
