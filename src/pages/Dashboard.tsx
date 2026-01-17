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
import { format } from "date-fns";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Shirt,
  Wrench,
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "confirmed":
      return "bg-primary/10 text-primary";
    case "pending":
      return "bg-warning/10 text-warning";
    case "completed":
      return "bg-success/10 text-success";
    case "in_progress":
      return "bg-info/10 text-info";
    case "cancelled":
      return "bg-destructive/10 text-destructive";
    default:
      return "bg-muted text-muted-foreground";
  }
};

interface Profile {
  full_name: string;
}

interface Booking {
  id: string;
  scheduled_date: string;
  scheduled_time: string;
  address: string;
  status: string;
  total_amount: number | null;
  created_at: string;
  service_categories: {
    name: string;
    icon: string | null;
  } | null;
  providers: {
    id: string;
    profiles: {
      full_name: string;
    } | null;
  } | null;
}

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      // Fetch profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", user.id)
        .maybeSingle();

      setProfile(profileData);
      setLoadingProfile(false);

      // Fetch bookings with service category and provider info
      const { data: bookingsData, error } = await supabase
        .from("bookings")
        .select(`
          id,
          scheduled_date,
          scheduled_time,
          address,
          status,
          total_amount,
          created_at,
          service_categories (
            name,
            icon
          ),
          providers (
            id,
            user_id
          )
        `)
        .eq("customer_id", user.id)
        .order("scheduled_date", { ascending: false });

      if (error) {
        console.error("Error fetching bookings:", error);
      } else {
        // Fetch provider names separately if providers exist
        const bookingsWithProviders = await Promise.all(
          (bookingsData || []).map(async (booking) => {
            if (booking.providers?.user_id) {
              const { data: providerProfile } = await supabase
                .from("profiles")
                .select("full_name")
                .eq("user_id", booking.providers.user_id)
                .maybeSingle();
              
              return {
                ...booking,
                providers: {
                  ...booking.providers,
                  profiles: providerProfile,
                },
              };
            }
            return {
              ...booking,
              providers: booking.providers ? { ...booking.providers, profiles: null } : null,
            };
          })
        );
        setBookings(bookingsWithProviders as Booking[]);
      }
      setLoadingBookings(false);
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  const upcomingBookings = bookings.filter(
    (b) => b.status === "confirmed" || b.status === "pending" || b.status === "in_progress"
  );
  const pastBookings = bookings.filter(
    (b) => b.status === "completed" || b.status === "cancelled"
  );

  const totalSpent = bookings
    .filter((b) => b.status === "completed")
    .reduce((sum, b) => sum + (b.total_amount || 0), 0);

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
                <p className="text-2xl font-bold text-foreground">{bookings.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-muted-foreground text-sm">Upcoming</p>
                <p className="text-2xl font-bold text-primary">{upcomingBookings.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-muted-foreground text-sm">Completed</p>
                <p className="text-2xl font-bold text-success">
                  {bookings.filter((b) => b.status === "completed").length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-muted-foreground text-sm">Total Spent</p>
                <p className="text-2xl font-bold text-foreground">
                  KSh {totalSpent.toLocaleString()}
                </p>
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
                  {loadingBookings ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : upcomingBookings.length === 0 ? (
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
                  {loadingBookings ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : pastBookings.length === 0 ? (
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
  booking: Booking;
  showRating?: boolean;
}

const BookingCard = ({ booking, showRating }: BookingCardProps) => {
  const IconComponent = iconMap[booking.service_categories?.icon || "Sparkles"] || Sparkles;
  const providerName = booking.providers?.profiles?.full_name || "Pending Assignment";
  
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-border bg-card hover:shadow-md transition-shadow">
      {/* Service Icon */}
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
        <IconComponent className="h-6 w-6 text-primary" />
      </div>

      {/* Booking Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-foreground">
              {booking.service_categories?.name || "Service"}
            </h3>
            <p className="text-sm text-muted-foreground">{providerName}</p>
          </div>
          <Badge className={getStatusColor(booking.status)}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1).replace("_", " ")}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {format(new Date(booking.scheduled_date), "MMM d, yyyy")}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {booking.scheduled_time}
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {booking.address}
          </div>
        </div>

        {showRating && booking.status === "completed" && (
          <div className="flex items-center gap-1 mt-2">
            <Button variant="ghost" size="sm" className="text-primary">
              Leave a Review
            </Button>
          </div>
        )}
      </div>

      {/* Price & Action */}
      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
        <span className="font-semibold text-foreground">
          {booking.total_amount ? `KSh ${booking.total_amount.toLocaleString()}` : "TBD"}
        </span>
        <Button variant="ghost" size="sm">
          Details
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default Dashboard;
