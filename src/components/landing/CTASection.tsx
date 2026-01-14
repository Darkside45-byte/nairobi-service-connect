import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, Briefcase } from "lucide-react";

const CTASection = () => {
  return (
    <section className="py-16 md:py-24 hero-gradient">
      <div className="container">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* For Customers */}
          <div className="bg-card/10 backdrop-blur-sm rounded-2xl p-8 border border-primary-foreground/10">
            <div className="w-14 h-14 rounded-xl bg-primary-foreground/20 flex items-center justify-center mb-6">
              <Users className="h-7 w-7 text-primary-foreground" />
            </div>
            <h3 className="text-2xl font-bold text-primary-foreground mb-4">
              Need a Service?
            </h3>
            <p className="text-primary-foreground/80 mb-6">
              Book trusted service providers in minutes. From cleaning to repairs, we've got you covered with verified professionals.
            </p>
            <Link to="/book">
              <Button variant="accent" size="lg">
                Book Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* For Providers */}
          <div className="bg-card/10 backdrop-blur-sm rounded-2xl p-8 border border-primary-foreground/10">
            <div className="w-14 h-14 rounded-xl bg-accent/20 flex items-center justify-center mb-6">
              <Briefcase className="h-7 w-7 text-accent" />
            </div>
            <h3 className="text-2xl font-bold text-primary-foreground mb-4">
              Want to Earn?
            </h3>
            <p className="text-primary-foreground/80 mb-6">
              Join our network of service providers. Set your own schedule, grow your client base, and get paid via M-PESA.
            </p>
            <Link to="/provider-signup">
              <Button variant="hero-outline" size="lg">
                Become a Provider
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
