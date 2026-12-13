import ErrorState from '../components/common/ErrorState.jsx';

export default function RouteError() {
  return (
    <div className="mx-auto max-w-lg p-4">
      <ErrorState error={{ message: 'Something unexpected happened on this page.' }} onRetry={() => window.location.reload()} />
    </div>
  );
}
