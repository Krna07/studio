'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { Header } from '@/components/header';
import { routes } from '@/lib/data';
import type { Route, Bus } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Bus as BusIcon, AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { RouteTimeline } from '@/components/route-timeline';

export default function TrackPage() {
  const params = useParams();
  const busId = params.busId as string;

  const [route, setRoute] = useState<Route | null>(null);
  const [bus, setBus] = useState<Bus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (busId) {
      for (const r of routes) {
        const foundBus = r.buses.find(b => b.id === busId);
        if (foundBus) {
          // Deep copy to prevent modifying original data across sessions
          const routeCopy = JSON.parse(JSON.stringify(r));
          const busCopy = routeCopy.buses.find((b: Bus) => b.id === busId);
          setBus(busCopy);
          setRoute(routeCopy);
          break;
        }
      }
    }
    setLoading(false);
  }, [busId]);

  if (loading) {
    return (
      <div className="flex flex-col h-screen bg-background font-body">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <p>Loading bus details...</p>
        </main>
      </div>
    );
  }

  if (!route || !bus) {
    return (
      <div className="flex flex-col h-screen bg-background font-body">
        <Header />
        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="text-destructive" /> Error
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>Bus not found. The bus ID may be incorrect or the bus might no longer be in service.</p>
            </CardContent>
            <CardFooter>
                 <Button asChild variant="outline">
                    <Link href="/">
                        <ArrowLeft className="mr-2" />
                        Back to Search
                    </Link>
                </Button>
            </CardFooter>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background font-body">
      <Header />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-2xl mx-auto">
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <div className="p-3 bg-primary/10 rounded-lg">
                           <BusIcon className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{bus.name}</p>
                            <p className="text-base font-medium text-muted-foreground">{route.name}</p>
                        </div>
                    </CardTitle>
                </CardHeader>
            </Card>

            <RouteTimeline route={route} initialBus={bus} />
        </div>
      </main>
    </div>
  );
}
