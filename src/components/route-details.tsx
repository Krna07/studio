import type { Route } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Bus, Clock, MapPin, Route as RouteIcon } from 'lucide-react';
import { BusInfoCard } from './bus-info-card';
import { DelayPredictionDialog } from './delay-prediction-dialog';
import Link from 'next/link';
import { Button } from './ui/button';

interface RouteDetailsProps {
  selectedRoute: Route | null;
  allRoutes: Route[];
  onSelectRoute: (routeId: string) => void;
}

export function RouteDetails({ selectedRoute, allRoutes, onSelectRoute }: RouteDetailsProps) {
  return (
    <div className="flex flex-col h-full p-4 space-y-4 bg-card text-card-foreground">
      <div>
        <h2 className="text-lg font-semibold mb-2">Select Route</h2>
        <Select onValueChange={onSelectRoute} defaultValue={selectedRoute?.id}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a bus route" />
          </SelectTrigger>
          <SelectContent>
            {allRoutes.map((route) => (
              <SelectItem key={route.id} value={route.id}>
                {route.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator />

      {selectedRoute ? (
        <ScrollArea className="flex-1">
          <div className="space-y-6 pr-4">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <RouteIcon className="text-primary" />
                  {selectedRoute.name}
                </h2>
                <p className="text-sm text-muted-foreground">{selectedRoute.stops.length} stops on this route.</p>
              </div>
              <DelayPredictionDialog route={selectedRoute} />
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Bus className="text-primary" />
                Active Buses
              </h3>
              <div className="space-y-3">
                {selectedRoute.buses.length > 0 ? (
                  selectedRoute.buses.map((bus) => (
                    <div key={bus.id} className="flex items-center gap-2">
                        <div className="flex-grow">
                            <BusInfoCard bus={bus} route={selectedRoute} />
                        </div>
                        <Button asChild>
                            <Link href={`/track/${bus.id}`}>Track</Link>
                        </Button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No active buses on this route currently.</p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <MapPin className="text-primary" />
                Bus Stops
              </h3>
              <ul className="space-y-2">
                {selectedRoute.stops.map((stop, index) => (
                  <li key={stop.id} className="flex items-center justify-between text-sm p-2 rounded-md hover:bg-muted/50">
                    <span className="font-medium text-foreground">{index + 1}. {stop.name}</span>
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{stop.scheduledTime}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </ScrollArea>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Please select a route to see details.</p>
        </div>
      )}
    </div>
  );
}
