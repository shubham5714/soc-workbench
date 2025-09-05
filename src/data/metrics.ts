export const getStaticMetrics = () => [
  {
    title: "Open Tickets",
    value: "4,564",
    change: 0.02,
  },
  {
    title: "Closed Tickets",
    value: "18,208",
    change: 0.08,
  },
  {
    title: "Average time to Notify",
    value: "12:01 min",
    change: 0.08,
  },
];

export const createTotalTicketsMetric = (count: number) => ({
  title: "Total Tickets",
  value: count.toLocaleString(),
  change: -0.08,
});
