import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Shirt, Wrench, ArrowRight, Star, Clock, Shield } from "lucide-react";

const services = [
  {
    id: "cleaning",
    icon: Sparkles,
    title: "Home Cleaning",
    description: "Professional cleaning for your home or office. We offer deep cleaning, regular maintenance, move-in/out cleaning, and post-construction cleanup.",
    features: ["Deep Cleaning", "Regular Maintenance", "Move-in/out Cleaning", "Office Cleaning"],
    price: "From KSh 2,000",
    duration: "2-4 hours",
    rating: 4.9,
    color: "bg-blue-500/10 text-primary",
  },
  {
    id: "laundry",
    icon: Shirt,
    title: "Laundry Services",
    description: "Complete laundry solutions including wash, dry, fold, and ironing. We offer pickup and delivery across Nairobi for your convenience.",
    features: ["Wash & Fold", "Ironing", "Dry Cleaning", "Pickup & Delivery"],
    price: "From KSh 500",
    duration: "24-48 hours",
    rating: 4.8,
    color: "bg-purple-500/10 text-purple-600",
  },
  {
    id: "handyman",
    icon: Wrench,
    title: "Handyman Services",
    description: "Skilled technicians for all your home repair needs. Plumbing, electrical work, carpentry, painting, and general maintenance.",
    features: ["Plumbing", "Electrical Work", "Carpentry", "Painting"],
    price: "From KSh 1,500",
    duration: "1-3 hours",
    rating: 4.9,
    color: "bg-orange-500/10 text-orange-600",
  },
];

const Services = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="hero-gradient py-16 md:py-24">
          <div className="container text-center">
            <h1 className="text-3xl md:text-5xl font-bold text-primary-foreground mb-4">
              Our Services
            </h1>
            <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto">
              Quality home services delivered by verified professionals. Choose the service you need and book in minutes.
            </p>
          </div>
        </section>

        {/* Services List */}
        <section className="py-16 md:py-24 bg-background">
          <div className="container">
            <div className="space-y-8">
              {services.map((service, index) => (
                <Card
                  key={service.id}
                  className="overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  <CardContent className="p-0">
                    <div className="grid md:grid-cols-3 gap-6">
                      {/* Icon & Title */}
                      <div className="p-6 md:p-8 flex flex-col items-start">
                        <div className={`w-16 h-16 rounded-2xl ${service.color} flex items-center justify-center mb-4`}>
                          <service.icon className="h-8 w-8" />
                        </div>
                        <h2 className="text-2xl font-bold text-foreground mb-2">
                          {service.title}
                        </h2>
                        <p className="text-muted-foreground text-sm mb-4">
                          {service.description}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {service.features.map((feature) => (
                            <span
                              key={feature}
                              className="px-3 py-1 bg-muted rounded-full text-xs text-muted-foreground"
                            >
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="p-6 md:p-8 bg-muted/30 flex flex-col justify-center">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                              <Star className="h-5 w-5 text-accent" />
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">{service.rating} Rating</p>
                              <p className="text-sm text-muted-foreground">Based on 500+ reviews</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Clock className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">{service.duration}</p>
                              <p className="text-sm text-muted-foreground">Average duration</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                              <Shield className="h-5 w-5 text-success" />
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">Verified Providers</p>
                              <p className="text-sm text-muted-foreground">Background checked</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* CTA */}
                      <div className="p-6 md:p-8 flex flex-col justify-center items-start md:items-center">
                        <p className="text-3xl font-bold text-primary mb-2">
                          {service.price}
                        </p>
                        <p className="text-sm text-muted-foreground mb-6">
                          Pay via M-PESA
                        </p>
                        <Link to={`/book?service=${service.id}`}>
                          <Button size="lg">
                            Book Now
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-muted/50">
          <div className="container text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Need a Custom Service?
            </h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              Can't find what you're looking for? Contact us and we'll connect you with the right provider.
            </p>
            <Button size="lg" variant="outline">
              Contact Us
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Services;
