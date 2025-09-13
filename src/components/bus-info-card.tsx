import type { Bus, Route } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Users } from 'lucide-react';
import { ETACalculator } from './eta-calculator';

interface BusInfoCardProps {
  bus: Bus;
  route: Route;
}

export function BusInfoCard({ bus, route }: BusInfoCardProps) {
  const capacityPercentage = (bus.passengers / bus.capacity) * 100;
  
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="p-4">
        <div className="flex justify-between items-center">
            <CardTitle className="text-base font-semibold">{bus.name}</CardTitle>
            <ETACalculator bus={bus} route={route} />
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            <span>Capacity</span>
          </div>
          <span>{bus.passengers} / {bus.capacity}</span>
        </div>
        <Progress value={capacityPercentage} className="mt-2 h-2" />
      </CardContent>
    </Card>
  );
}
