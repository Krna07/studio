'use client';

import { useState } from 'react';
import { Header } from '@/components/header';
import { BusMap } from '@/components/bus-map';
import { RouteDetails } from '@/components/route-details';
import type { Route } from '@/lib/types';
import { routes as allRoutes } from '@/lib/data';
import { RouteSearch } from './route-search';
import { RouteSearchResults } from './route-search-results';

interface DashboardProps {
  initialRoutes: Route[];
}

export function Dashboard({ initialRoutes }: DashboardProps) {
  const [routes] = useState<Route[]>(initialRoutes);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(initialRoutes[0] || null);
  
  const handleSelectRoute = (routeId: string) => {
    const route = routes.find(r => r.id === routeId) || null;
    setSelectedRoute(route);
  };

  return (
    <div className="flex flex-col h-screen bg-background font-body">
      <Header />
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 overflow-hidden">
        <aside className="col-span-1 border-r border-border overflow-y-auto">
          <RouteDetails
            selectedRoute={selectedRoute}
            allRoutes={routes}
            onSelectRoute={handleSelectRoute}
          />
        </aside>
        <div className="lg:col-span-2 xl:col-span-3">
          <BusMap route={selectedRoute} key={selectedRoute?.id}/>
        </div>
      </main>
    </div>
  );
}
