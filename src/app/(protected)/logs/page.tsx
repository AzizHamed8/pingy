"use client";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Activity } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function LogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/logs")
      .then((res) => res.json())
      .then((data) => setLogs(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-5xl p-6">
      <Breadcrumb pageName="Activity Logs" />

      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className="mt-10 text-center text-muted-foreground">
          No logs yet.
        </div>
      ) : (
        <div className="space-y-4">
          {logs.map((log, i) => (
            <Card key={i} className="shadow-md">
              <CardContent className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 md:grid-cols-4">
                <div>
                  <p className="text-sm text-muted-foreground">User</p>
                  <p className="font-medium">{log.username}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Action</p>
                  <Badge
                    variant={
                      log.action === "delete"
                        ? "destructive"
                        : log.action === "create"
                          ? "default"
                          : "outline"
                    }
                    className="capitalize"
                  >
                    {log.action}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Target</p>
                  <p className="font-medium capitalize">
                    {log.targetType}: {log.targetName}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CalendarDays size={16} />
                  {new Date(log.timestamp).toLocaleString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
