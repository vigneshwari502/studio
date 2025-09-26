'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calculator } from 'lucide-react';
import ResultsCard from './results-card';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const formSchema = z.object({
  principal: z.coerce.number().min(1000, { message: 'Principal must be at least ₹1,000.' }),
  rate: z.coerce
    .number()
    .min(0.1, { message: 'Interest rate must be positive.' })
    .max(50, { message: 'Rate seems unusually high.' }),
  years: z.coerce
    .number()
    .min(1, { message: 'Period must be at least 1 year.' })
    .max(50, { message: 'Period seems unusually long.' }),
  compoundingFrequency: z.enum(['1', '2', '4', '12']), // Annually, Half-yearly, Quarterly, Monthly
});

type FormValues = z.infer<typeof formSchema>;

interface CalculationResult {
  maturityAmount: number;
  totalInterest: number;
}

export default function FdCalculator() {
  const [result, setResult] = React.useState<CalculationResult | null>(null);
  const [isResultVisible, setIsResultVisible] = React.useState(false);
  const [formValues, setFormValues] = React.useState<FormValues | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principal: 50000,
      rate: 6.5,
      years: 5,
      compoundingFrequency: '4', // Quarterly
    },
    mode: 'onChange',
  });

  const onSubmit = (values: FormValues) => {
    const { principal, rate, years, compoundingFrequency } = values;
    const n = parseInt(compoundingFrequency, 10);
    const r = rate / 100;

    const maturityAmount = principal * Math.pow(1 + r / n, n * years);
    const totalInterest = maturityAmount - principal;

    setResult({ maturityAmount, totalInterest });
    setFormValues(values);
    setIsResultVisible(true);
  };

  const compoundingFrequencyOptions = {
    '1': 'Annually',
    '2': 'Half-Yearly',
    '4': 'Quarterly',
    '12': 'Monthly',
  };

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Calculator className="text-primary" />
            Deposit Details
          </CardTitle>
          <CardDescription>Enter your FD details to see the potential returns.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="principal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Principal Amount (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 50000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="rate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Annual Interest Rate (%)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 6.5" {...field} step="0.1" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="years"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Period (in years)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="compoundingFrequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Compounding Frequency</FormLabel>
                    <Select onValuechange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select compounding frequency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(compoundingFrequencyOptions).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <Button type="submit" className="w-full" size="lg">
                <Calculator className="mr-2" />
                Calculate
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <div className="relative min-h-[500px]">
        <div
          className={cn(
            'absolute inset-0 transition-opacity duration-500',
            isResultVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
          )}
        >
          {result && formValues && (
            <ResultsCard
              principal={formValues.principal}
              totalInterest={result.totalInterest}
              maturityAmount={result.maturityAmount}
              formValues={{
                fdAmount: formValues.principal,
                interestRate: formValues.rate,
                period: formValues.years,
                compoundingFrequency:
                  compoundingFrequencyOptions[
                    formValues.compoundingFrequency as keyof typeof compoundingFrequencyOptions
                  ],
              }}
            />
          )}
        </div>
        {!isResultVisible && (
          <div className="absolute inset-0">
            <Card className="flex h-full flex-1 items-center justify-center rounded-lg border-dashed bg-muted/30">
              <div className="text-center text-muted-foreground">
                <p>Enter your details and click Calculate.</p>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
