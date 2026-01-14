import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Shirt, Wrench, ArrowRight } from "lucide-react";

const services = [
  {
    icon: Sparkles,
    title: "Home Cleaning",
    description: "Professional cleaning for your home or office. Deep cleaning, regular maintenance, and move-in/out cleaning available.",
    price: "From KSh 2,000",
    color: "bg-blue-500/10 text-primary",
  },
  {
    icon: Shirt,
    title: "Laundry Services",
    description: "Wash, dry, fold, and ironing services. Pickup and delivery available across Nairobi.",
    price: "From KSh 500",
    color: "bg-purple-500/10 text-purple-600",
  },
  {
    icon: Wrench,
    title: "Handyman Services",
    description: "Plumbing, electrical, carpentry, and general repairs. Skilled technicians at your service.",
    price: "From KSh 1,500",
    color: "bg-orange-500/10 text-orange-600",
  },
];

const ServicesSection = () => {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">
            Our Services
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2 mb-4">
            What We Offer
          </h2>
          <p className="text-muted-foreground">
            Quality services delivered by verified professionals. Book with confidence, pay with ease.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <Card
              key={service.title}
              className="group relative overflow-hidden border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="p-6">
                {/* Icon */}
                <div className={`w-14 h-14 rounded-xl ${service.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <service.icon className="h-7 w-7" />
                </div>

                {/* Content */}
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {service.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-4">
                  {service.description}
                </p>

                {/* Price & CTA */}
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <span className="text-primary font-semibold">
                    {service.price}
                  </span>
                  <Link to="/book">
                    <Button variant="ghost" size="sm" className="group/btn">
                      Book Now
                      <ArrowRight className="ml-1 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-10">
          <Link to="/services">
            <Button variant="outline" size="lg">
              View All Services
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
