import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import TransferValueRating from "./TransferValueRating";

const meta = {
  title: "Transfers/Transfer Value Rating",
  component: TransferValueRating,
  args: { fee: 20_000_000, marketValue: 30_000_000, transferType: null },
  parameters: { layout: "centered" },
} satisfies Meta<typeof TransferValueRating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Buyer: Story = {};

export const Seller: Story = {
  args: { perspective: "seller" },
};

export const Unrated: Story = {
  args: { marketValue: null },
};
