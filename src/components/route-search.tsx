'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Header } from './header';
import { Bus, ArrowRightLeft } from 'lucide-react';

export function RouteSearch() {
  const [from, setFrom] = useState('Guntur');
  const [to, setTo] = useState('Tenali');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/routes?from=${from}&to=${to}`);
  };

  const handleSwap = () => {
      setFrom(to);
      setTo(from);
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
                <div className="p-3 bg-primary/10 rounded-full">
                    <Bus className="w-8 h-8 text-primary" />
                </div>
            </div>
            <CardTitle>Where do you want to go?</CardTitle>
            <CardDescription>Find buses between two locations.</CardDescription>
          </CardHeader>
          <form onSubmit={handleSearch}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="from">From</Label>
                <Input id="from" placeholder="Enter starting location" value={from} onChange={(e) => setFrom(e.target.value)} required />
              </div>
               <div className="flex justify-center">
                    <Button variant="ghost" size="icon" type="button" onClick={handleSwap}>
                        <ArrowRightLeft className="w-4 h-4" />
                    </Button>
                </div>
              <div className="space-y-2">
                <Label htmlFor="to">To</Label>
                <Input id="to" placeholder="Enter destination" value={to} onChange={(e) => setTo(e.target.value)} required />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full">
                Find Buses
              </Button>
            </CardFooter>
          </form>
        </Card>
      </main>
    </div>
  );
}
