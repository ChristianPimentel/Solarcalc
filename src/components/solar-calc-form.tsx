"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Calculator,
  Download,
  Loader2,
  Ruler,
  AlertCircle,
  CheckCircle2,
  Maximize,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { validateRailMeasurements } from '@/ai/flows/validate-rail-measurements';
import type { ValidateRailMeasurementsOutput } from '@/ai/flows/validate-rail-measurements';

const formSchema = z.object({
  length: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .min(0.1, 'Length is required.'),
  width: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .min(0.1, 'Width is required.'),
  otherMeasurements: z.string().optional(),
  plateSize: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .min(1, 'Plate size must be at least 1.'),
  plates: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .int()
    .min(1, 'Number of plates must be at least 1.'),
  sections: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .int()
    .min(2, 'Number of sections must be at least 2 for this calculation.'),
});

type FormValues = z.infer<typeof formSchema>;

interface ResultState {
  validation: ValidateRailMeasurementsOutput | null;
  calculation: number | null;
  error: string | null;
  inputs: FormValues | null;
}

export function SolarCalcForm() {
  const [results, setResults] = useState<ResultState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      length: undefined,
      width: undefined,
      otherMeasurements: '',
      plateSize: 45,
      plates: undefined,
      sections: undefined,
    },
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setResults(null);
    try {
      const validation = await validateRailMeasurements({
        length: values.length,
        width: values.width,
        otherMeasurements: values.otherMeasurements,
      });

      const calculation =
        (values.plates * values.plateSize - 24) / (values.sections - 1);

      setResults({
        validation,
        calculation,
        error: null,
        inputs: values,
      });
    } catch (error) {
      console.error('An error occurred:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      setResults({
        validation: null,
        calculation: null,
        error: `Failed to get validation. ${errorMessage}`,
        inputs: values,
      });
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not validate measurements. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handleDownload = () => {
    if (!results || !results.inputs) return;

    const dataToDownload = {
      appName: 'SolarCalc',
      timestamp: new Date().toISOString(),
      inputs: results.inputs,
      results: {
        aiValidation: results.validation,
        calculatedMeasurement: results.calculation,
      },
    };

    const jsonString = JSON.stringify(dataToDownload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `solarcalc_results_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Card className="w-full transition-all duration-500 ease-in-out">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl font-headline">
            <Ruler className="h-6 w-6" /> Measurement Input
          </CardTitle>
          <CardDescription>
            All length measurements should be in inches.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="length"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rail Foot Length</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 6.5" {...field} step="0.01"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="width"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rail Foot Width</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 4" {...field} step="0.01"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="otherMeasurements"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Other Measurements/Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., L-shaped, contains 3 holes"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="plateSize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Plate Size (inches)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 45" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="plates"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Plates</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 12" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="sections"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Ranch Sections</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 3" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Calculator className="mr-2 h-4 w-4" />
                )}
                Calculate & Validate
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {results && (
        <Card className="mt-8 w-full animate-in fade-in-50 duration-500">
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {results.validation && (
              <Alert variant={results.validation.isValid ? 'default' : 'destructive'}>
                {results.validation.isValid ? (
                    <CheckCircle2 className="h-4 w-4" />
                ) : (
                    <AlertCircle className="h-4 w-4" />
                )}
                <AlertTitle>
                  {results.validation.isValid
                    ? 'Measurements Appear Valid'
                    : 'Potential Issue with Measurements'}
                </AlertTitle>
                <AlertDescription>
                  {results.validation.explanation}
                </AlertDescription>
              </Alert>
            )}
            
            {results.calculation !== null && (
              <div className="p-4 rounded-md bg-secondary/50">
                <h3 className="font-semibold text-secondary-foreground mb-2">Calculated Plate Measurement</h3>
                <p className="text-3xl font-bold text-primary">
                  {results.calculation.toFixed(2)} inches
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  This is the calculated length based on your inputs.
                </p>
              </div>
            )}
            
            {results.error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{results.error}</AlertDescription>
              </Alert>
            )}

          </CardContent>
          <CardFooter>
            <Button onClick={handleDownload} variant="outline" className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Download Results as JSON
            </Button>
          </CardFooter>
        </Card>
      )}
    </>
  );
}
