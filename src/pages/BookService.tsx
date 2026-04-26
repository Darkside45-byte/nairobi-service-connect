import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { CalendarIcon, MapPin, Clock, Sparkles, Shirt, Wrench, CheckCircle, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Shirt,
  Wrench,
};

const timeSlots = [
  "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM",
  "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM",
  "04:00 PM", "05:00 PM", "06:00 PM",
];

interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  base_price: number;
  description: string | null;
}

interface BookingDetails {
  service: ServiceCategory | null;
  date: Date | undefined;
  time: string;
  address: string;
}

const BookService = () => {
  const [searchParams] = useSearchParams();
  const [services, setServices] = useState<ServiceCategory[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [selectedService, setSelectedService] = useState<string>("");
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState<string>("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [bookingDetails, setBookingDetails] = useState<BookingDetails>({
    service: null,
    date: undefined,
    time: "",
    address: "",
  });
  const { toast } = useToast();
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  // Fetch service categories
  useEffect(() => {
    const fetchServices = async () => {
      const { data, error } = await supabase
        .from("service_categories")
        .select("*")
        .order("name");

      if (error) {
        console.error("Error fetching services:", error);
        toast({
          title: "Error",
          description: "Failed to load services. Please try again.",
          variant: "destructive",
        });
      } else {
        setServices(data || []);
        // Pre-select service from URL params
        const serviceParam = searchParams.get("service");
        if (serviceParam && data) {
          const matchedService = data.find((s) => s.slug === serviceParam);
          if (matchedService) {
            setSelectedService(matchedService.id);
          }
        }
      }
      setLoadingServices(false);
    };

    fetchServices();
  }, [searchParams, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast({
        title: "Login Required",
        description: "Please log in to book a service.",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    if (!selectedService || !date || !time || !address || !phone) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields including M-PESA phone number.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    const selectedServiceData = services.find((s) => s.id === selectedService);

    const { data: booking, error } = await supabase
      .from("bookings")
      .insert({
        customer_id: user.id,
        service_category_id: selectedService,
        scheduled_date: format(date, "yyyy-MM-dd"),
        scheduled_time: time,
        address: address,
        notes: notes || null,
        total_amount: selectedServiceData?.base_price || null,
      })
      .select()
      .single();

    if (error || !booking) {
      setIsSubmitting(false);
      console.error("Error creating booking:", error);
      toast({
        title: "Booking Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
      return;
    }

    // Trigger M-PESA STK Push
    const { data: stkData, error: stkError } = await supabase.functions.invoke("mpesa-stk-push", {
      body: {
        phone,
        amount: selectedServiceData?.base_price || 1,
        bookingId: booking.id,
      },
    });

    setIsSubmitting(false);

    if (stkError || !stkData?.success) {
      toast({
        title: "Payment Initiation Failed",
        description: stkData?.error || stkError?.message || "Could not start M-PESA payment.",
        variant: "destructive",
      });
      return;
    }

    setBookingDetails({
      service: selectedServiceData || null,
      date,
      time,
      address,
    });

    setIsSubmitted(true);
    toast({
      title: "Check Your Phone 📱",
      description: "Enter your M-PESA PIN to complete payment.",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-12 md:py-20 bg-muted/30">
          <div className="container max-w-lg">
            <Card className="text-center">
              <CardContent className="p-8">
                <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="h-8 w-8 text-success" />
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  Booking Confirmed!
                </h2>
                <p className="text-muted-foreground mb-6">
                  Your service request has been submitted. A provider will be assigned shortly and you'll receive confirmation via SMS.
                </p>
                <div className="space-y-4 text-left bg-muted/50 rounded-lg p-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Service:</span>
                    <span className="font-medium">{bookingDetails.service?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date:</span>
                    <span className="font-medium">{bookingDetails.date && format(bookingDetails.date, "PPP")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Time:</span>
                    <span className="font-medium">{bookingDetails.time}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Location:</span>
                    <span className="font-medium">{bookingDetails.address}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <Link to="/dashboard">
                    <Button className="w-full">View My Bookings</Button>
                  </Link>
                  <Button variant="outline" onClick={() => {
                    setIsSubmitted(false);
                    setSelectedService("");
                    setDate(undefined);
                    setTime("");
                    setAddress("");
                    setNotes("");
                  }}>
                    Book Another Service
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12 md:py-20 bg-muted/30">
        <div className="container max-w-3xl">
          {/* Page Header */}
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              Book a Service
            </h1>
            <p className="text-muted-foreground">
              Select your service, pick a time, and we'll connect you with a trusted provider.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <Card>
              <CardHeader>
                <CardTitle>Service Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Service Selection */}
                <div className="space-y-3">
                  <Label>Select Service *</Label>
                  {loadingServices ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-3 gap-4">
                      {services.map((service) => {
                        const IconComponent = iconMap[service.icon || "Sparkles"] || Sparkles;
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => setSelectedService(service.id)}
                            className={cn(
                              "p-4 rounded-xl border-2 text-left transition-all duration-200",
                              selectedService === service.id
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/50"
                            )}
                          >
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                              <IconComponent className="h-5 w-5 text-primary" />
                            </div>
                            <p className="font-semibold text-foreground">{service.name}</p>
                            <p className="text-sm text-muted-foreground">
                              From KSh {service.base_price.toLocaleString()}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Date & Time */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Select Date *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {date ? format(date, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 bg-popover" align="start">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={setDate}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label>Select Time *</Label>
                    <Select value={time} onValueChange={setTime}>
                      <SelectTrigger>
                        <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                        <SelectValue placeholder="Pick a time" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover">
                        {timeSlots.map((slot) => (
                          <SelectItem key={slot} value={slot}>
                            {slot}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <Label htmlFor="address">Service Location *</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="address"
                      placeholder="Enter your full address in Nairobi"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* M-PESA Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone">M-PESA Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="07XX XXX XXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    You'll receive an STK push to authorize payment
                  </p>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Any special instructions or requirements..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>

                {/* Payment Info */}
                <div className="bg-accent/10 rounded-xl p-4 border border-accent/30">
                  <p className="font-semibold text-foreground mb-1">
                    💳 Payment via M-PESA
                  </p>
                  <p className="text-sm text-muted-foreground">
                    You'll receive an M-PESA payment prompt after your booking is confirmed. Pay only when satisfied with the service.
                  </p>
                </div>

                {/* Login prompt for non-authenticated users */}
                {!user && (
                  <div className="bg-primary/5 rounded-xl p-4 border border-primary/20">
                    <p className="text-sm text-muted-foreground">
                      <strong className="text-foreground">Login Required:</strong> You'll need to{" "}
                      <Link to="/login" className="text-primary font-medium hover:underline">
                        log in
                      </Link>{" "}
                      or{" "}
                      <Link to="/register" className="text-primary font-medium hover:underline">
                        create an account
                      </Link>{" "}
                      to complete your booking.
                    </p>
                  </div>
                )}

                {/* Submit */}
                <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Confirm Booking"
                  )}
                </Button>
              </CardContent>
            </Card>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default BookService;
