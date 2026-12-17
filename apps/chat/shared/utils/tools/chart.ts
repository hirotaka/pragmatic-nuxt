import { tool } from 'ai'
import { z } from 'zod'
import type { UIToolInvocation } from 'ai'

export type ChartUIToolInvocation = UIToolInvocation<typeof chartTool>

const chartSchema = z.object({
  title: z.string().optional().describe('Title of the chart'),
  data: z.array(z.record(z.string(), z.union([z.string(), z.number()]))).min(1).describe('Each data point must contain the xKey and a number for every series key'),
  xKey: z.string().describe('The property name in data objects to use for x-axis values (e.g., "month", "date")'),
  series: z.array(z.object({
    key: z.string().describe('The property name in data objects for this series (must exist in all data points)'),
    name: z.string().describe('Display name for this series in the legend'),
    color: z.string().describe('Hex color code for this line (e.g., "#3b82f6" for blue, "#10b981" for green)')
  })).min(1).describe('Array of series configurations (minimum 1 series). Each series represents one line on the chart'),
  xLabel: z.string().optional().describe('Optional label for x-axis'),
  yLabel: z.string().optional().describe('Optional label for y-axis')
})

export const chartTool = tool({
  description: 'Create a line chart visualization with one or multiple data series. Use this tool to display time-series data, trends, or comparisons between different metrics over time.',
  inputSchema: chartSchema,
  outputSchema: chartSchema,
  execute: async (chart) => {
    if (chart.data.some(row => !Object.hasOwn(row, chart.xKey)
      || chart.series.some(({ key }) => !Object.hasOwn(row, key) || !Number.isFinite(row[key])))) {
      throw new Error('Each chart point needs an axis value and numeric series values.')
    }
    await new Promise(resolve => setTimeout(resolve, 1500))
    return chart
  }
})
