"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="space-y-4 py-24 text-center">
      <h1 className="h1">Что-то пошло не так</h1>
      <p className="text-muted">Something went wrong. Возможно, внешний сервис временно недоступен.</p>
      <button type="button" className="btn btn-primary" onClick={reset}>Повторить · Retry</button>
    </div>
  );
}
