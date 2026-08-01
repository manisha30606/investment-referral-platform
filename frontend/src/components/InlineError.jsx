export function InlineError({ message }) {
  return (
    <div className="rounded-control border border-rust/25 bg-rust/5 px-4 py-3 font-sans text-sm text-rust">
      {message}
    </div>
  );
}
