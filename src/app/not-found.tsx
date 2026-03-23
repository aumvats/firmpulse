export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 mx-auto rounded-full bg-surface border border-border flex items-center justify-center mb-6">
          <span className="font-heading text-3xl font-bold text-text-secondary/40">404</span>
        </div>
        <h1 className="font-heading text-2xl font-bold text-text-primary mb-2 tracking-tight">
          Page Not Found
        </h1>
        <p className="text-text-secondary mb-6 leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <a
          href="/"
          className="inline-flex items-center px-5 py-2.5 bg-primary text-white font-medium rounded-md hover:bg-primary-hover transition-colors duration-fast"
        >
          Go to Homepage
        </a>
      </div>
    </div>
  );
}
