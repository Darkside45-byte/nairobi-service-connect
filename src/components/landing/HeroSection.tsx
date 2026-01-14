import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Clock, Star } from "lucide-react";
import heroImage from "@/assets/hero-image.jpg";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden">
      {/* Background with overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="TaskBolt Kenya service providers"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/80 to-foreground/40" />
      </div>

      {/* Content */}
      <div className="container relative z-10 py-20 md:py-32 lg:py-40">
        <div className="max-w-2xl space-y-6 animate-slide-up">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/20 backdrop-blur-sm px-4 py-2 text-sm text-primary-foreground border border-primary/30">
            <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
            Trusted by 1,000+ Kenyans in Nairobi
          </div>

          {/* Headline */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground leading-tight">
            Services,{" "}
            <span className="text-accent">fast</span> and{" "}
            <span className="text-primary">trusted</span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg md:text-xl text-primary-foreground/80 max-w-xl">
            Connect with verified local service providers for cleaning, laundry, and handyman services. Book in minutes, pay with M-PESA.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link to="/book">
              <Button variant="accent" size="xl" className="w-full sm:w-auto">
                Book a Service
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/provider-signup">
              <Button variant="hero-outline" size="xl" className="w-full sm:w-auto">
                Become a Provider
              </Button>
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap gap-6 pt-6">
            <div className="flex items-center gap-2 text-primary-foreground/80">
              <Shield className="h-5 w-5 text-accent" />
              <span className="text-sm">Verified Providers</span>
            </div>
            <div className="flex items-center gap-2 text-primary-foreground/80">
              <Clock className="h-5 w-5 text-accent" />
              <span className="text-sm">Same-Day Service</span>
            </div>
            <div className="flex items-center gap-2 text-primary-foreground/80">
              <Star className="h-5 w-5 text-accent" />
              <span className="text-sm">4.9 Rating</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
