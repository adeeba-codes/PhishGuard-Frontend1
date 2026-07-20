import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';

// Pages
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import Dashboard from '@/pages/Dashboard';
import ScanUrl from '@/pages/ScanUrl';
import UrlScanReport from '@/pages/UrlScanReport';
import ScanEmail from '@/pages/ScanEmail';
import Threats from '@/pages/Threats';
import ThreatDetail from '@/pages/ThreatDetail';
import Analytics from '@/pages/Analytics';
import Notifications from '@/pages/Notifications';
import Settings from '@/pages/Settings';

const queryClient = new QueryClient();

// Component to handle layout wrapper for protected routes
const ProtectedAppRoute = ({ component: Component }: { component: React.ComponentType }) => (
  <ProtectedRoute>
    <AppLayout>
      <Component />
    </AppLayout>
  </ProtectedRoute>
);

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />

      {/* Protected Routes */}
      <Route path="/dashboard">
        {() => <ProtectedAppRoute component={Dashboard} />}
      </Route>
      <Route path="/scan/url/:id">
        {() => <ProtectedAppRoute component={UrlScanReport} />}
      </Route>
      <Route path="/scan/url">
        {() => <ProtectedAppRoute component={ScanUrl} />}
      </Route>
      <Route path="/scan/email">
        {() => <ProtectedAppRoute component={ScanEmail} />}
      </Route>
      <Route path="/threats">
        {() => <ProtectedAppRoute component={Threats} />}
      </Route>
      <Route path="/threats/:id">
        {() => <ProtectedAppRoute component={ThreatDetail} />}
      </Route>
      <Route path="/analytics">
        {() => <ProtectedAppRoute component={Analytics} />}
      </Route>
      <Route path="/notifications">
        {() => <ProtectedAppRoute component={Notifications} />}
      </Route>
      <Route path="/settings">
        {() => <ProtectedAppRoute component={Settings} />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, '') || ''}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
