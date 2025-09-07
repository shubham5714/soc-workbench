"use client";

import { VChart } from "@visactor/react-vchart";
import { useTheme } from "next-themes";

interface AlertData {
  type: string;
  value: number;
}

interface ChartProps {
  data: AlertData[];
}

export default function Chart({ data }: ChartProps) {
  const { theme, systemTheme } = useTheme();
  
  // Determine if we're in dark mode
  const isDarkMode = theme === 'dark' || (theme === 'system' && systemTheme === 'dark');
  
  // Define colors based on theme
  const textColors = {
    primary: isDarkMode ? 'hsl(210, 40%, 98%)' : 'hsl(222.2, 84%, 4.9%)',
    secondary: isDarkMode ? 'hsl(215, 20.2%, 65.1%)' : 'hsl(215.4, 16.3%, 46.9%)'
  };
  
  const spec = {
    type: 'pie',
    data: [
      {
        id: 'id0',
        values: data
      }
    ],
    outerRadius: 0.8,
    innerRadius: 0.5,
    padAngle: 0.6,
    valueField: 'value',
    categoryField: 'type',
    pie: {
      style: {
        cornerRadius: 10
      },
      state: {
        hover: {
          outerRadius: 0.85,
          stroke: isDarkMode ? '#fff' : '#000',
          lineWidth: 1
        },
        selected: {
          outerRadius: 0.85,
          stroke: isDarkMode ? '#fff' : '#000',
          lineWidth: 1
        }
      }
    },
    legends: {
      visible: true
    },
    label: {
      visible: true,
      formatMethod: (label: any, data: any) => {
        // Safety check to ensure data exists and has required properties
        if (!data || typeof data.value !== 'number' || !data.type) {
          return {
            type: 'rich',
            text: [
              {
                text: '0\n',
                fill: textColors.primary,
                fontSize: 18,
                fontWeight: 600,
                stroke: false
              },
              {
                text: data?.type || 'Unknown',
                fill: textColors.secondary,
                fontSize: 16,
                fontWeight: 500,
                stroke: false
              }
            ]
          };
        }
        
        return {
          type: 'rich',
          text: [
            {
              text: `${data.value}\n`,
              fill: textColors.primary,
              fontSize: 18,
              fontWeight: 600,
              stroke: false
            },
            {
              text: data.type,
              fill: textColors.secondary,
              fontSize: 14,
              fontWeight: 500,
              stroke: false
            }
          ]
        };
      },
      style: {
        disableAutoWrapLine: true
      }
    },
    tooltip: {
      mark: {
        content: [
          {
            key: (datum: AlertData) => datum.type,
            value: (datum: AlertData) => {
              const total = data.reduce((sum, item) => sum + item.value, 0);
              const percentage = total > 0 ? Math.round((datum.value / total) * 100) : 0;
              return `${datum.value} (${percentage}%)`;
            }
          }
        ]
      }
    }
  };

  return (
    <div className="h-full w-full">
      <VChart spec={spec} />
    </div>
  );
}
