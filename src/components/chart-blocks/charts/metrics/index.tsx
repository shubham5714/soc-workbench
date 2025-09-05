"use client";

import { useEffect, useState } from "react";
import Container from "@/components/container";
import { getStaticMetrics, createTotalTicketsMetric } from "@/data/metrics";
import { getTotalTicketsCount } from "@/lib/supabase";
import MetricCard from "./components/metric-card";

type Metric = {
  title: string;
  value: string;
  change: number;
};

export default function Metrics() {
  const [totalTicketsCount, setTotalTicketsCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchTicketsCount() {
      try {
        const count = await getTotalTicketsCount();
        setTotalTicketsCount(count);
      } catch (error) {
        console.error('Failed to fetch tickets count:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTicketsCount();
  }, []);

  const staticMetrics = getStaticMetrics();
  const totalTicketsMetric = createTotalTicketsMetric(totalTicketsCount);
  const allMetrics: Metric[] = [totalTicketsMetric, ...staticMetrics];

  return (
    <Container className="grid grid-cols-1 gap-y-6 border-b border-border py-4 phone:grid-cols-2 laptop:grid-cols-4">
      {allMetrics.map((metric) => (
        <MetricCard 
          key={metric.title} 
          {...metric} 
          value={isLoading && metric.title === "Total Tickets" ? "Loading..." : metric.value}
        />
      ))}
    </Container>
  );
}
