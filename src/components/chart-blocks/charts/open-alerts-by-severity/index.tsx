"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { getOpenAlertsBySeverity } from "@/lib/supabase";
import { useAuth } from "@/components/auth/auth-provider";
import ChartTitle from "../../components/chart-title";
import Chart from "./chart";

interface AlertData {
  type: string;
  value: number;
}

export default function OpenAlertsBySeverity() {
  const { user } = useAuth();
  const [alertsData, setAlertsData] = useState<AlertData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalAlerts, setTotalAlerts] = useState(0);

  useEffect(() => {
    async function fetchAlertsData() {
      if (!user) {
        setIsLoading(false);
        return;
      }

      try {
        const data = await getOpenAlertsBySeverity();
        setAlertsData(data);
        setTotalAlerts(data.reduce((sum, item) => sum + item.value, 0));
      } catch (error) {
        console.error('Failed to fetch alerts data:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchAlertsData();
  }, [user]);

  if (isLoading) {
    return (
      <section className="flex h-full flex-col gap-2">
        <ChartTitle title="Open Alerts by Severity" icon={AlertTriangle} />
        <div className="flex h-full items-center justify-center">
          <span className="text-muted-foreground">Loading...</span>
        </div>
      </section>
    );
  }

  if (alertsData.length === 0) {
    return (
      <section className="flex h-full flex-col gap-2">
        <ChartTitle title="Open Alerts by Severity" icon={AlertTriangle} />
        <div className="flex h-full items-center justify-center">
          <span className="text-muted-foreground">No open alerts</span>
        </div>
      </section>
    );
  }

  return (
    <section className="flex h-full flex-col gap-2">
      <ChartTitle title="Open Alerts by Severity" icon={AlertTriangle} />
      <Indicator totalAlerts={totalAlerts} />
      <div className="relative max-h-80 flex-grow">
        <Chart data={alertsData} />
      </div>
    </section>
  );
}

function Indicator({ totalAlerts }: { totalAlerts: number }) {
  return (
    <div className="mt-3">
      <span className="mr-1 text-2xl font-medium">
        {totalAlerts.toLocaleString()}
      </span>
      <span className="text-muted-foreground/60">Open Alerts</span>
    </div>
  );
}
