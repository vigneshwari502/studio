'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';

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

const chartConfig = {
  principal: {
    label: 'Principal',
    color: 'hsl(var(--chart-1))',
  },
  interest: {
    label: 'Interest',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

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

  const chartData = [
    { name: 'Principal', value: principal, fill: 'var(--color-principal)' },
    { name: 'Interest', value: totalInterest, fill: 'var(--color-interest)' },
  ];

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
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-[250px]"
          >
            <PieChart>
              <Tooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                innerRadius={50}
                labelLine={false}
                label={({
                  cx,
                  cy,
                  midAngle,
                  innerRadius,
                  outerRadius,
                  percent,
                  index,
                }) => {
                  const RADIAN = Math.PI / 180;
                  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                  const x = cx + radius * Math.cos(-midAngle * RADIAN);
                  const y = cy + radius * Math.sin(-midAngle * RADIAN);

                  return (
                    <text
                      x={x}
                      y={y}
                      fill="white"
                      textAnchor={x > cx ? 'start' : 'end'}
                      dominantBaseline="central"
                      className="text-xs font-bold"
                    >
                      {chartData[index].name}
                    </text>
                  );
                }}
              >
                {chartData.map((entry) => (
                  <Cell key={`cell-${entry.name}`} fill={entry.fill} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>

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
             <div className="rounded-lg border bg-card p-4">
              <p className="text-sm text-muted-foreground">Principal Amount</p>
              <p className="font-headline text-2xl font-bold">
                {formatCurrency(principal)}
              </p>
            </div>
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
