import { Search, Calendar, CheckCircle, CreditCard } from "lucide-react";

const steps = [
  {
    icon: Search,
    step: "01",
    title: "Choose a Service",
    description: "Browse our services and select what you need - cleaning, laundry, or handyman.",
  },
  {
    icon: Calendar,
    step: "02",
    title: "Pick Date & Time",
    description: "Select a convenient date and time that works for your schedule.",
  },
  {
    icon: CreditCard,
    step: "03",
    title: "Pay with M-PESA",
    description: "Secure payment via M-PESA. Only pay when you're satisfied.",
  },
  {
    icon: CheckCircle,
    step: "04",
    title: "Service Complete",
    description: "Our verified provider completes the job. Rate and review your experience.",
  },
];

const HowItWorksSection = () => {
  return (
    <section className="py-16 md:py-24 bg-muted/50">
      <div className="container">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">
            How It Works
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2 mb-4">
            Book in 4 Simple Steps
          </h2>
          <p className="text-muted-foreground">
            Getting help has never been easier. Follow these simple steps to book your service.
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="relative text-center group"
            >
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-[60%] w-full h-0.5 bg-border" />
              )}

              {/* Icon */}
              <div className="relative mx-auto w-20 h-20 rounded-2xl bg-card shadow-md flex items-center justify-center mb-4 group-hover:shadow-lg group-hover:scale-105 transition-all duration-300 border border-border">
                <step.icon className="h-8 w-8 text-primary" />
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-accent text-accent-foreground text-xs font-bold flex items-center justify-center">
                  {step.step}
                </span>
              </div>

              {/* Content */}
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {step.title}
              </h3>
              <p className="text-muted-foreground text-sm">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
