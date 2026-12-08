import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import MarketValueChart from "./MarketValueChart";

const meta = {
  title: "Players/Market Value Chart",
  component: MarketValueChart,
  decorators: [
    (Story) => (
      <div className="analytics-panel w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MarketValueChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const History: Story = {
  args: {
    data: [
      { date: "2023-06-01", marketValue: 4_000_000 },
      { date: "2024-01-15", marketValue: 10_000_000 },
      { date: "2024-09-15", marketValue: 20_000_000 },
      { date: "2025-06-01", marketValue: 18_000_000 },
    ],
  },
};

export const SingleValuation: Story = {
  args: { data: [{ date: "2025-06-01", marketValue: 18_000_000 }] },
};
