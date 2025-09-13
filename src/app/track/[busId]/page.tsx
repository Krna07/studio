'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Header } from '@/components/header';
import { BusMap } from '@/components/bus-map';
import { RouteDetails } from '@/components/route-details';
import { routes } from '@/lib/data';
import type { Route, Bus } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bus as BusIcon, MapPin, Clock } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function TrackPage() {
  const params = useParams();
  const busId = params.busId;

  const [route, setRoute] = useState<Route | null>(null);
  const [bus, setBus] = useState<Bus | null>(null);

  useEffect(() => {
    if (busId) {
      for (const r of routes) {
        const foundBus = r.buses.find(b => b.id === busId);
        if (foundBus) {
          setBus(foundBus);
          setRoute(r);
          break;
        }
      }
    }
  }, [busId]);

  if (!route || !bus) {
    return (
      <div className="flex flex-col h-screen bg-background font-body">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <p>Loading bus details...</p>
        </main>
      </div>
    );
  }

  const currentStopIndex = bus.stopIndex > 0 ? bus.stopIndex - 1 : 0;
  const nextStopIndex = bus.stopIndex;
  const nextStop = route.stops[nextStopIndex];
  const previousStop = route.stops[currentStopIndex];


  return (
    <div className="flex flex-col h-screen bg-background font-body">
      <Header />
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 overflow-hidden">
        <aside className="col-span-1 border-r border-border overflow-y-auto p-4 flex flex-col gap-4">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BusIcon className="text-primary" /> {bus.name}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-sm space-y-2">
                       <p>Route: <span className="font-semibold">{route.name}</span></p>
                        {previousStop && <p>Just left: <span className="font-semibold">{previousStop.name}</span></p>}
                        {nextStop && <p>Next stop: <span className="font-semibold">{nextStop.name}</span></p>}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg font-semibold flex items-center gap-2">
                        <MapPin className="text-primary" /> Stops
                    </CardTitle>
                </CardHeader>
                <CardContent>
                     <ul className="space-y-2">
                        {route.stops.map((stop, index) => (
                        <li key={stop.id} className={`flex items-center justify-between text-sm p-2 rounded-md ${index === nextStopIndex ? 'bg-primary/20' : ''}`}>
                            <span className={`font-medium ${index === nextStopIndex ? 'text-primary' : 'text-foreground'}`}>{index + 1}. {stop.name}</span>
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{stop.scheduledTime}</span>
                            </div>
                        </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>


        </aside>
        <div className="lg:col-span-2 xl:col-span-3">
          <BusMap route={route} />
        </div>
      </main>
    </div>
  );
}
