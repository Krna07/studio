'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { routes } from '@/lib/data';
import type { Route } from '@/lib/types';
import { Bus, Clock, Users, ArrowRight } from 'lucide-react';

export function RouteSearchResults() {
  const searchParams = useSearchParams();
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const [filteredRoutes, setFilteredRoutes] = useState<Route[]>([]);

  useEffect(() => {
    if (from && to) {
      const results = routes.filter(
        (route) => route.from.toLowerCase() === from.toLowerCase() && route.to.toLowerCase() === to.toLowerCase()
      );
      setFilteredRoutes(results);
    }
  }, [from, to]);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Available Buses</h1>
            <p className="text-muted-foreground text-lg">
              Showing routes from <span className="font-semibold text-primary">{from}</span> to <span className="font-semibold text-primary">{to}</span>
            </p>
          </div>

          {filteredRoutes.length > 0 ? (
            <div className="space-y-4">
              {filteredRoutes.flatMap((route) =>
                route.buses.map((bus) => (
                  <Card key={bus.id}>
                    <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <Bus className="w-8 h-8 text-primary" />
                        <div>
                          <p className="font-bold text-lg">{route.name} - {bus.name}</p>
                          <p className="text-sm text-muted-foreground">{route.stops.length} stops</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 text-sm">
                        <div className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span>{route.stops[0].scheduledTime}</span>
                            <ArrowRight className="w-4 h-4 text-muted-foreground" />
                            <span>{route.stops[route.stops.length-1].scheduledTime}</span>
                        </div>
                         <div className="flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-muted-foreground" />
                            <span>{bus.passengers}/{bus.capacity}</span>
                        </div>
                      </div>
                      <Button asChild>
                        <Link href={`/track/${bus.id}`}>Live Track</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          ) : (
             <Card>
                <CardContent className="p-8 text-center">
                    <p className="text-lg text-muted-foreground">No buses found for the selected route.</p>
                     <Button asChild variant="link">
                        <Link href="/">Try another search</Link>
                    </Button>
                </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
