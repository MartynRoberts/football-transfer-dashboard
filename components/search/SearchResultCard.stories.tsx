import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SearchResultCard from "./SearchResultCard";

const meta = {
  title: "Search/Search Result Card",
  component: SearchResultCard,
  decorators: [
    (Story) => (
      <div className="analytics-panel w-full max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SearchResultCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Player: Story = {
  args: {
    result: { type: "player", name: "Alex Morgan", detail: "Midfielder" },
  },
};

export const League: Story = {
  args: {
    compact: true,
    result: {
      type: "league",
      name: "Premier League",
      detail: "England",
      transfermarktId: "GB1",
    },
  },
};
