import { Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState.jsx';

export default function Forbidden() {
  return (
    <div className="mx-auto max-w-lg p-4">
      <EmptyState icon={Lock} title="403 · Access denied" message="You do not have permission to view this page.">
        <Link to="/" className="btn-primary">Back to events</Link>
      </EmptyState>
    </div>
  );
}
