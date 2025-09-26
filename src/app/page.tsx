import FdCalculator from '@/app/components/fd-calculator';

export default function Home() {
  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl">
        <header className="mb-8 text-center">
          <h1 className="font-headline text-4xl font-bold tracking-tight text-primary sm:text-5xl md:text-6xl">
            Smart FD Calculator
          </h1>
          <p className="mt-3 text-lg text-foreground/80 sm:mt-4">
            Calculate your Fixed Deposit returns and get AI-powered insights.
          </p>
        </header>
        <FdCalculator />
      </div>
    </main>
  );
}
