import { useAuth } from '@/contexts/AuthContext';
import { useGetNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, AlertTriangle, ShieldCheck, Info, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { getGetNotificationsQueryKey } from '@workspace/api-client-react';
import { Link } from 'wouter';

export default function Notifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const { data: notifications, isLoading } = useGetNotifications(
    { userId: user?.id || '' }, 
    { query: { enabled: !!user?.id } as any }
  );

  const markReadMutation = useMarkNotificationRead({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey({ userId: user?.id || '' }) });
      }
    }
  });

  const markAllReadMutation = useMarkAllNotificationsRead({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey({ userId: user?.id || '' }) });
      }
    }
  });

  const handleMarkRead = (id: string) => {
    markReadMutation.mutate({ id });
  };

  const handleMarkAllRead = () => {
    if (user?.id) {
      markAllReadMutation.mutate({ data: { userId: user.id } });
    }
  };

  const getIcon = (type: string, severity?: string) => {
    if (type === 'threat_alert') {
      if (severity === 'critical') return <ShieldAlert className="h-5 w-5 text-destructive" />;
      return <AlertTriangle className="h-5 w-5 text-chart-4" />;
    }
    if (type === 'scan_complete') return <ShieldCheck className="h-5 w-5 text-primary" />;
    return <Info className="h-5 w-5 text-blue-400" />;
  };

  const unreadCount = notifications?.filter(n => !n.read).length || 0;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-mono">System Log</h1>
          <p className="text-muted-foreground mt-1">Alerts, scan completions, and security advisories.</p>
        </div>
        {unreadCount > 0 && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleMarkAllRead}
            disabled={markAllReadMutation.isPending}
            className="font-mono text-xs border-primary/20 text-primary hover:bg-primary/10"
          >
            <CheckCircle2 className="mr-2 h-4 w-4" /> Acknowledge All
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-24 bg-card rounded-lg border border-border"></div>
            ))}
          </div>
        ) : notifications && notifications.length > 0 ? (
          notifications.map((notif) => (
            <Card 
              key={notif.id} 
              className={`border-border transition-colors ${!notif.read ? 'bg-secondary/30 border-l-2 border-l-primary' : 'bg-card'}`}
            >
              <CardContent className="p-4 flex gap-4">
                <div className="shrink-0 mt-1">
                  {getIcon(notif.type, notif.severity)}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className={`font-medium ${!notif.read ? 'text-foreground' : 'text-foreground/80'}`}>
                      {notif.title}
                    </h3>
                    <span className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                      {new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {notif.message}
                  </p>
                  
                  <div className="flex items-center gap-3 pt-2">
                    {notif.severity && (
                      <Badge variant="outline" className={`text-[10px] font-mono uppercase ${
                        notif.severity === 'critical' ? 'text-destructive border-destructive/30' : 
                        notif.severity === 'high' ? 'text-chart-4 border-chart-4/30' : 
                        'text-muted-foreground border-border'
                      }`}>
                        {notif.severity}
                      </Badge>
                    )}
                    
                    {notif.link && (
                      <Link href={notif.link}>
                        <span className="text-xs text-primary hover:underline cursor-pointer font-mono">
                          View details →
                        </span>
                      </Link>
                    )}
                    
                    {!notif.read && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 px-2 text-xs ml-auto font-mono text-muted-foreground hover:text-foreground"
                        onClick={() => handleMarkRead(notif.id)}
                      >
                        Acknowledge
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-20 border border-dashed border-border rounded-xl">
            <Bell className="h-10 w-10 mx-auto mb-4 text-muted-foreground opacity-20" />
            <h3 className="font-medium font-mono text-muted-foreground">Log Empty</h3>
            <p className="text-sm text-muted-foreground/60 mt-1">No system events recorded.</p>
          </div>
        )}
      </div>
    </div>
  );
}
