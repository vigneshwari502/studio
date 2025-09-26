'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { PieChart, Pie, Cell, LabelList } from 'recharts';
import { Button } from '@/components/ui/button';
import { Lightbulb, Loader2, PieChart as PieChartIcon } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { getAiExplanation } from '@/app/actions';
import type { ExplainFdCalculationInput } from '@/ai/flows/explain-fd-calculation';
import { useToast } from '@/hooks/use-toast';

interface ResultsCardProps {
  principal: number;
  totalInterest: number;
  maturityAmount: number;
  formValues: Omit<ExplainFdCalculationInput, 'maturityAmount' | 'totalInterest'>;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export default function ResultsCard({
  principal,
  totalInterest,
  maturityAmount,
  formValues,
}: ResultsCardProps) {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [aiExplanation, setAiExplanation] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const chartData = React.useMemo(
    () => [
      { name: 'Principal Amount', value: principal, fill: 'var(--chart-1)' },
      { name: 'Total Interest', value: totalInterest, fill: 'var(--chart-2)' },
    ],
    [principal, totalInterest]
  );

  const chartConfig = {
    principal: { label: 'Principal', color: 'hsl(var(--chart-1))' },
    interest: { label: 'Interest', color: 'hsl(var(--chart-2))' },
  };

  const total = principal + totalInterest;

  const handleGetExplanation = async () => {
    setIsDialogOpen(true);
    if (aiExplanation) return;

    setIsLoading(true);
    const result = await getAiExplanation({
      ...formValues,
      maturityAmount,
      totalInterest,
    });

    if (result.success) {
      setAiExplanation(result.explanation);
    } else {
      setAiExplanation('Could not load AI insights. Please try again later.');
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
    }
    setIsLoading(false);
  };

  return (
    <>
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <PieChartIcon className="text-primary" />
            Calculation Results
          </CardTitle>
          <CardDescription>Your estimated returns after the deposit period.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-4 text-center">
            <div className="rounded-lg border bg-card p-4">
              <p className="text-sm text-muted-foreground">Maturity Amount</p>
              <p className="font-headline text-3xl font-bold text-primary">
                {formatCurrency(maturityAmount)}
              </p>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <p className="text-sm text-muted-foreground">Total Interest Earned</p>
              <p className="font-headline text-2xl font-bold text-accent">
                {formatCurrency(totalInterest)}
              </p>
            </div>
          </div>
          <div className="h-[200px] w-full">
            <ChartContainer config={chartConfig} className="mx-auto aspect-square h-full">
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={value => formatCurrency(Number(value))}
                    />
                  }
                />
                <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={2}>
                  {chartData.map(entry => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                  <LabelList
                    dataKey="name"
                    position="outside"
                    offset={10}
                    className="fill-foreground text-xs"
                    formatter={(value: string) => value.split(' ')[0]}
                  />
                </Pie>
              </PieChart>
            </ChartContainer>
          </div>
          <div className="text-center">
            <Button onClick={handleGetExplanation} disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Lightbulb className="mr-2 h-4 w-4" />
              )}
              Get AI Insights
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lightbulb className="text-accent" />
              AI-Powered Explanation
            </DialogTitle>
            <DialogDescription>
              Here's a breakdown of your calculation and some financial tips.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto pr-4 text-sm">
            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="sr-only">Loading insights...</span>
              </div>
            )}
            {aiExplanation && (
              <p className="whitespace-pre-wrap leading-relaxed text-foreground/90">{aiExplanation}</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
