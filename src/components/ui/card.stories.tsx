import type { Meta, StoryObj } from "@storybook/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const meta = {
  title: "UI/Card",
  component: Card,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card className="w-96">
      <CardHeader>
        <CardTitle>Card Title</CardTitle>
        <CardDescription>Card description goes here</CardDescription>
      </CardHeader>
      <CardContent>
        <p>This is the card content area.</p>
      </CardContent>
    </Card>
  ),
};

export const WithButton: Story = {
  render: () => (
    <Card className="w-96">
      <CardHeader>
        <CardTitle>Action Card</CardTitle>
        <CardDescription>Card with an action button</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="mb-4">Card content with a button below.</p>
        <Button className="w-full">Click Action</Button>
      </CardContent>
    </Card>
  ),
};

export const ServiceCard: Story = {
  render: () => (
    <Card className="w-96">
      <CardHeader>
        <CardTitle>Professional Plumbing</CardTitle>
        <CardDescription>Expert plumbing services at affordable rates</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600">Price per hour</p>
            <p className="text-2xl font-bold">$50</p>
          </div>
          <p className="text-sm text-gray-700">
            We offer professional plumbing services for residential and commercial properties.
          </p>
          <Button className="w-full">Book Now</Button>
        </div>
      </CardContent>
    </Card>
  ),
};

export const MultipleCards: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-4 w-full max-w-4xl">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardHeader>
            <CardTitle>Service {i}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Card content {i}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  ),
};
