import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState.jsx';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg p-4">
      <EmptyState icon={Compass} title="404 · Page not found" message="The page you are looking for does not exist.">
        <Link to="/" className="btn-primary">Back to events</Link>
      </EmptyState>
    </div>
  );
}
