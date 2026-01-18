import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "@/components/ui/button";

const meta = {
  title: "UI/Button",
  component: Button,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    children: {
      control: "text",
      description: "Button label text",
    },
    disabled: {
      control: "boolean",
      description: "Whether button is disabled",
    },
    type: {
      control: { type: "select" },
      options: ["button", "submit", "reset"],
    },
    onClick: {
      action: "clicked",
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Click me",
  },
};

export const Primary: Story = {
  args: {
    children: "Primary Button",
    className: "bg-blue-600 text-white hover:bg-blue-700",
  },
};

export const Secondary: Story = {
  args: {
    children: "Secondary Button",
    className: "bg-gray-200 text-gray-900 hover:bg-gray-300",
  },
};

export const Disabled: Story = {
  args: {
    children: "Disabled Button",
    disabled: true,
  },
};

export const Large: Story = {
  args: {
    children: "Large Button",
    className: "px-8 py-4 text-lg",
  },
};

export const Small: Story = {
  args: {
    children: "Small",
    className: "px-2 py-1 text-sm",
  },
};

export const Loading: Story = {
  args: {
    children: "Loading...",
    disabled: true,
  },
};
