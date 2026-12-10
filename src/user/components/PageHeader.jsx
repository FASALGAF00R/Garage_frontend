// The black-to-white banner at the top of each account page.
export default function PageHeader({ title, description, children }) {
  return (
    <div className="bg-brand flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 text-white print:hidden">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold break-words">{title}</h1>
        {description && <p className="text-white/85">{description}</p>}
      </div>
      {children}
    </div>
  );
}
