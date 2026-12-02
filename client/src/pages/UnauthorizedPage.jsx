import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

export function UnauthorizedPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
      <Card className="max-w-md text-center">
        <CardHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <CardTitle className="pt-2">Access Restricted</CardTitle>
          <CardDescription>
            Your account role does not have permission to open this section.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link to="/dashboard">
            <Button className="w-full">Return to My Workspace</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
