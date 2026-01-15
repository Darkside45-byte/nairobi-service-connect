import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Calendar,
  Clock,
  MapPin,
  Star,
  Plus,
  ChevronRight,
  Sparkles,
  Shirt,
  Wrench,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const mockBookings = [
  {
    id: "1",
    service: "Home Cleaning",
    icon: Sparkles,
    provider: "Mary W.",
    date: "Jan 15, 2026",
    time: "10:00 AM",
    location: "Westlands, Nairobi",
    status: "confirmed",
    price: "KSh 3,500",
  },
  {
    id: "2",
    service: "Laundry Services",
    icon: Shirt,
    provider: "Pending Assignment",
    date: "Jan 18, 2026",
    time: "09:00 AM",
    location: "Kilimani, Nairobi",
    status: "pending",
    price: "KSh 1,200",
  },
  {
    id: "3",
    service: "Handyman Services",
    icon: Wrench,
    provider: "Peter O.",
    date: "Jan 10, 2026",
    time: "02:00 PM",
    location: "Lavington, Nairobi",
    status: "completed",
    price: "KSh 2,500",
    rating: 5,
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case "confirmed":
      return "bg-primary/10 text-primary";
    case "pending":
      return "bg-warning/10 text-warning";
    case "completed":
      return "bg-success/10 text-success";
    case "cancelled":
      return "bg-destructive/10 text-destructive";
    default:
      return "bg-muted text-muted-foreground";
  }
};

interface Profile {
  full_name: string;
}

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      
      const { data } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", user.id)
        .single();
      
      setProfile(data);
      setLoadingProfile(false);
    };

    if (user) {
      fetchProfile();
    }
  }, [user]);

  const upcomingBookings = mockBookings.filter(
    (b) => b.status === "confirmed" || b.status === "pending"
  );
  const pastBookings = mockBookings.filter(
    (b) => b.status === "completed" || b.status === "cancelled"
  );

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const displayName = profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "User";

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8 md:py-12 bg-muted/30">
        <div className="container">
          {/* Welcome Section */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                Welcome back, {displayName}! 👋
              </h1>
              <p className="text-muted-foreground mt-1">
                Here's an overview of your bookings
              </p>
            </div>
            <Link to="/book">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Book New Service
              </Button>
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <p className="text-muted-foreground text-sm">Total Bookings</p>
                <p className="text-2xl font-bold text-foreground">12</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-muted-foreground text-sm">Upcoming</p>
                <p className="text-2xl font-bold text-primary">2</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-muted-foreground text-sm">Completed</p>
                <p className="text-2xl font-bold text-success">10</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-muted-foreground text-sm">Total Spent</p>
                <p className="text-2xl font-bold text-foreground">KSh 45K</p>
              </CardContent>
            </Card>
          </div>

          {/* Bookings */}
          <Card>
            <CardHeader>
              <CardTitle>My Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6">
                  <TabsTrigger value="upcoming">
                    Upcoming ({upcomingBookings.length})
                  </TabsTrigger>
                  <TabsTrigger value="past">
                    Past ({pastBookings.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="upcoming" className="space-y-4">
                  {upcomingBookings.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground mb-4">
                        No upcoming bookings
                      </p>
                      <Link to="/book">
                        <Button>Book a Service</Button>
                      </Link>
                    </div>
                  ) : (
                    upcomingBookings.map((booking) => (
                      <BookingCard key={booking.id} booking={booking} />
                    ))
                  )}
                </TabsContent>

                <TabsContent value="past" className="space-y-4">
                  {pastBookings.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">
                        No past bookings yet
                      </p>
                    </div>
                  ) : (
                    pastBookings.map((booking) => (
                      <BookingCard key={booking.id} booking={booking} showRating />
                    ))
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

interface BookingCardProps {
  booking: (typeof mockBookings)[0];
  showRating?: boolean;
}

const BookingCard = ({ booking, showRating }: BookingCardProps) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-border bg-card hover:shadow-md transition-shadow">
      {/* Service Icon */}
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
        <booking.icon className="h-6 w-6 text-primary" />
      </div>

      {/* Booking Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-foreground">{booking.service}</h3>
            <p className="text-sm text-muted-foreground">{booking.provider}</p>
          </div>
          <Badge className={getStatusColor(booking.status)}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {booking.date}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {booking.time}
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {booking.location}
          </div>
        </div>

        {showRating && booking.status === "completed" && (
          <div className="flex items-center gap-1 mt-2">
            {booking.rating ? (
              <>
                {Array.from({ length: booking.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                ))}
                <span className="text-sm text-muted-foreground ml-1">
                  Your rating
                </span>
              </>
            ) : (
              <Button variant="ghost" size="sm" className="text-primary">
                Leave a Review
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Price & Action */}
      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
        <span className="font-semibold text-foreground">{booking.price}</span>
        <Button variant="ghost" size="sm">
          Details
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default Dashboard;
