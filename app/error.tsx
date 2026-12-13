"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main>
      <h1>Ошибка загрузки</h1>
      <button className="btn" onClick={reset}>
        Повторить
      </button>
    </main>
  );
}
