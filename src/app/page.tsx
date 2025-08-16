import { SolarCalcForm } from '@/components/solar-calc-form';
import { SolarCalcLogo } from '@/components/icons';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center p-4 sm:p-8 md:p-12 bg-background">
      <div className="w-full max-w-2xl mx-auto">
        <div className="flex flex-col items-center justify-center space-y-4 mb-8 text-center">
          <SolarCalcLogo className="h-16 w-16 text-primary" />
          <h1 className="text-4xl sm:text-5xl font-bold font-headline text-foreground tracking-tight">
            SolarCalc
          </h1>
          <p className="text-lg text-muted-foreground max-w-md">
            Enter your ranch rail measurements to validate and calculate specifications for solar panel installation.
          </p>
        </div>
        <SolarCalcForm />
      </div>
    </main>
  );
}
