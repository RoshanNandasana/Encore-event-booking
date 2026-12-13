import { WifiOff } from 'lucide-react';
import EmptyState from './EmptyState.jsx';

export default function ErrorState({ error, onRetry, children }) {
  return (
    <EmptyState icon={WifiOff} title="We hit a snag" message={error.message}>
      {onRetry && <button type="button" className="btn-primary" onClick={onRetry}>Try again</button>}
      {children}
    </EmptyState>
  );
}
