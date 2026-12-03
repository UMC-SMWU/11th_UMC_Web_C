export function RequestMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="py-16 text-center" role={onRetry ? "alert" : "status"}>
      <p className="text-sm text-gray-600">{message}</p>
      {onRetry && <button type="button" onClick={onRetry} className="mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm text-white">다시 시도</button>}
    </div>
  );
}
