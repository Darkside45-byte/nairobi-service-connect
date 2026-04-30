import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Users,
  Calendar,
  DollarSign,
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  ShieldAlert,
  CreditCard,
  Receipt,
} from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Provider {
  id: string;
  user_id: string;
  business_name: string | null;
  verification_status: string;
  created_at: string;
  is_available: boolean;
  total_jobs: number;
  service_categories: {
    name: string;
  } | null;
  profiles: {
    full_name: string;
    phone: string | null;
  } | null;
}

interface Booking {
  id: string;
  scheduled_date: string;
  scheduled_time: string;
  address: string;
  status: string;
  total_amount: number | null;
  created_at: string;
  provider_id: string | null;
  service_category_id: string;
  service_categories: {
    name: string;
  } | null;
  customer_profile: {
    full_name: string;
  } | null;
  provider_profile: {
    full_name: string;
  } | null;
}

interface Payment {
  id: string;
  amount: number;
  phone_number: string;
  status: string;
  mpesa_receipt_number: string | null;
  result_desc: string | null;
  transaction_date: string | null;
  created_at: string;
  booking_id: string | null;
  user_id: string;
  customer_name?: string;
  service_name?: string;
}

interface Metrics {
  totalBookings: number;
  pendingBookings: number;
  completedBookings: number;
  totalProviders: number;
  pendingProviders: number;
  approvedProviders: number;
  totalRevenue: number;
  successfulPayments: number;
}

const AdminDashboard = () => {
  const { isAdmin, loading, user } = useAdminAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState("overview");
  const [providers, setProviders] = useState<Provider[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [metrics, setMetrics] = useState<Metrics>({
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    totalProviders: 0,
    pendingProviders: 0,
    approvedProviders: 0,
    totalRevenue: 0,
    successfulPayments: 0,
  });
  const [loadingData, setLoadingData] = useState(true);
  const [updatingProvider, setUpdatingProvider] = useState<string | null>(null);
  const [assigningBooking, setAssigningBooking] = useState<string | null>(null);

  const assignProvider = async (bookingId: string, providerId: string) => {
    setAssigningBooking(bookingId);
    const { error } = await supabase.rpc("admin_assign_provider", {
      _booking_id: bookingId,
      _provider_id: providerId,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Provider assigned", description: "Booking updated successfully." });
      fetchData();
    }
    setAssigningBooking(null);
  };

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    } else if (!loading && !isAdmin) {
      navigate("/dashboard");
    }
  }, [isAdmin, loading, user, navigate]);

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin]);

  const fetchData = async () => {
    setLoadingData(true);

    // Fetch providers with their profiles
    const { data: providersData, error: providersError } = await supabase
      .from("providers")
      .select(`
        id,
        user_id,
        business_name,
        verification_status,
        created_at,
        is_available,
        total_jobs,
        service_categories (name)
      `)
      .order("created_at", { ascending: false });

    if (providersError) {
      console.error("Error fetching providers:", providersError);
    } else {
      // Fetch profiles for providers
      const providersWithProfiles = await Promise.all(
        (providersData || []).map(async (provider) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name, phone")
            .eq("user_id", provider.user_id)
            .maybeSingle();
          
          return { ...provider, profiles: profile };
        })
      );
      setProviders(providersWithProfiles);
    }

    // Fetch bookings
    const { data: bookingsData, error: bookingsError } = await supabase
      .from("bookings")
      .select(`
        id,
        customer_id,
        provider_id,
        service_category_id,
        scheduled_date,
        scheduled_time,
        address,
        status,
        total_amount,
        created_at,
        service_categories (name),
        providers (user_id)
      `)
      .order("created_at", { ascending: false })
      .limit(50);

    if (bookingsError) {
      console.error("Error fetching bookings:", bookingsError);
    } else {
      // Fetch customer and provider profiles
      const bookingsWithProfiles = await Promise.all(
        (bookingsData || []).map(async (booking) => {
          const { data: customerProfile } = await supabase
            .from("profiles")
            .select("full_name")
            .eq("user_id", booking.customer_id)
            .maybeSingle();

          let providerProfile = null;
          if (booking.providers?.user_id) {
            const { data: profile } = await supabase
              .from("profiles")
              .select("full_name")
              .eq("user_id", booking.providers.user_id)
              .maybeSingle();
            providerProfile = profile;
          }

          return {
            ...booking,
            customer_profile: customerProfile,
            provider_profile: providerProfile,
          };
        })
      );
      setBookings(bookingsWithProfiles as Booking[]);
    }

    // Fetch payments and enrich with customer/service names
    const { data: paymentsData, error: paymentsError } = await supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    let enrichedPayments: Payment[] = [];
    if (paymentsError) {
      console.error("Error fetching payments:", paymentsError);
    } else {
      enrichedPayments = await Promise.all(
        (paymentsData || []).map(async (p: any) => {
          const [{ data: prof }, { data: bk }] = await Promise.all([
            supabase.from("profiles").select("full_name").eq("user_id", p.user_id).maybeSingle(),
            p.booking_id
              ? supabase
                  .from("bookings")
                  .select("service_categories(name)")
                  .eq("id", p.booking_id)
                  .maybeSingle()
              : Promise.resolve({ data: null } as any),
          ]);
          return {
            ...p,
            customer_name: prof?.full_name || "Unknown",
            service_name: (bk as any)?.service_categories?.name || "—",
          } as Payment;
        })
      );
      setPayments(enrichedPayments);
    }

    // Calculate metrics
    const allProviders = providersData || [];
    const allBookings = bookingsData || [];
    const successful = enrichedPayments.filter(
      (p) => p.status === "success" || p.status === "completed"
    );

    setMetrics({
      totalBookings: allBookings.length,
      pendingBookings: allBookings.filter((b) => b.status === "pending").length,
      completedBookings: allBookings.filter((b) => b.status === "completed").length,
      totalProviders: allProviders.length,
      pendingProviders: allProviders.filter((p) => p.verification_status === "pending").length,
      approvedProviders: allProviders.filter((p) => p.verification_status === "approved").length,
      totalRevenue: successful.reduce((sum, p) => sum + (p.amount || 0), 0),
      successfulPayments: successful.length,
    });

    setLoadingData(false);
  };

  const updateProviderStatus = async (providerId: string, status: "approved" | "rejected") => {
    setUpdatingProvider(providerId);

    const { error } = await supabase
      .from("providers")
      .update({ verification_status: status })
      .eq("id", providerId);

    if (error) {
      console.error("Error updating provider:", error);
      toast({
        title: "Error",
        description: "Failed to update provider status.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: `Provider ${status === "approved" ? "approved" : "rejected"} successfully.`,
      });
      fetchData();
    }

    setUpdatingProvider(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-success/10 text-success">Approved</Badge>;
      case "pending":
        return <Badge className="bg-warning/10 text-warning">Pending</Badge>;
      case "rejected":
        return <Badge className="bg-destructive/10 text-destructive">Rejected</Badge>;
      case "completed":
        return <Badge className="bg-success/10 text-success">Completed</Badge>;
      case "confirmed":
        return <Badge className="bg-primary/10 text-primary">Confirmed</Badge>;
      case "in_progress":
        return <Badge className="bg-info/10 text-info">In Progress</Badge>;
      case "cancelled":
        return <Badge className="bg-destructive/10 text-destructive">Cancelled</Badge>;
      case "success":
        return <Badge className="bg-success/10 text-success">Success</Badge>;
      case "failed":
        return <Badge className="bg-destructive/10 text-destructive">Failed</Badge>;
      default:
        return <Badge className="bg-muted text-muted-foreground">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Card className="max-w-md">
            <CardContent className="p-8 text-center">
              <ShieldAlert className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2">Access Denied</h2>
              <p className="text-muted-foreground">
                You don't have permission to access this page.
              </p>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8 bg-muted/30">
        <div className="container">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Manage providers, bookings, and platform metrics
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="providers">Providers</TabsTrigger>
              <TabsTrigger value="bookings">Bookings</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview">
              {loadingData ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  {/* Metrics Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Calendar className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-muted-foreground text-sm">Total Bookings</p>
                            <p className="text-2xl font-bold text-foreground">{metrics.totalBookings}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                            <Clock className="h-5 w-5 text-warning" />
                          </div>
                          <div>
                            <p className="text-muted-foreground text-sm">Pending</p>
                            <p className="text-2xl font-bold text-foreground">{metrics.pendingBookings}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                            <Users className="h-5 w-5 text-success" />
                          </div>
                          <div>
                            <p className="text-muted-foreground text-sm">Providers</p>
                            <p className="text-2xl font-bold text-foreground">{metrics.approvedProviders}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                            <DollarSign className="h-5 w-5 text-accent" />
                          </div>
                          <div>
                            <p className="text-muted-foreground text-sm">M-PESA Revenue</p>
                            <p className="text-2xl font-bold text-foreground">
                              KSh {metrics.totalRevenue.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Pending Providers Alert */}
                  {metrics.pendingProviders > 0 && (
                    <Card className="mb-6 border-warning/50 bg-warning/5">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Clock className="h-5 w-5 text-warning" />
                            <div>
                              <p className="font-semibold text-foreground">
                                {metrics.pendingProviders} Provider{metrics.pendingProviders > 1 ? "s" : ""} Awaiting Approval
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Review and approve new provider applications
                              </p>
                            </div>
                          </div>
                          <Button variant="outline" onClick={() => setActiveTab("providers")}>
                            Review Now
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Recent Bookings */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Recent Bookings
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Customer</TableHead>
                            <TableHead>Service</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {bookings.slice(0, 5).map((booking) => (
                            <TableRow key={booking.id}>
                              <TableCell className="font-medium">
                                {booking.customer_profile?.full_name || "Unknown"}
                              </TableCell>
                              <TableCell>{booking.service_categories?.name || "Service"}</TableCell>
                              <TableCell>
                                {format(new Date(booking.scheduled_date), "MMM d, yyyy")}
                              </TableCell>
                              <TableCell>{getStatusBadge(booking.status)}</TableCell>
                              <TableCell className="text-right">
                                {booking.total_amount
                                  ? `KSh ${booking.total_amount.toLocaleString()}`
                                  : "TBD"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>

            {/* Providers Tab */}
            <TabsContent value="providers">
              <Card>
                <CardHeader>
                  <CardTitle>Provider Management</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingData ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : providers.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">No providers registered yet.</p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Service</TableHead>
                          <TableHead>Phone</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Jobs</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {providers.map((provider) => (
                          <TableRow key={provider.id}>
                            <TableCell className="font-medium">
                              {provider.profiles?.full_name || provider.business_name || "Unknown"}
                            </TableCell>
                            <TableCell>{provider.service_categories?.name || "N/A"}</TableCell>
                            <TableCell>{provider.profiles?.phone || "N/A"}</TableCell>
                            <TableCell>{getStatusBadge(provider.verification_status)}</TableCell>
                            <TableCell>{provider.total_jobs}</TableCell>
                            <TableCell className="text-right">
                              {provider.verification_status === "pending" && (
                                <div className="flex justify-end gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-success hover:text-success"
                                    onClick={() => updateProviderStatus(provider.id, "approved")}
                                    disabled={updatingProvider === provider.id}
                                  >
                                    {updatingProvider === provider.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <CheckCircle className="h-4 w-4" />
                                    )}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-destructive hover:text-destructive"
                                    onClick={() => updateProviderStatus(provider.id, "rejected")}
                                    disabled={updatingProvider === provider.id}
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </Button>
                                </div>
                              )}
                              {provider.verification_status !== "pending" && (
                                <span className="text-sm text-muted-foreground">—</span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Bookings Tab */}
            <TabsContent value="bookings">
              <Card>
                <CardHeader>
                  <CardTitle>All Bookings</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingData ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : bookings.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">No bookings yet.</p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Customer</TableHead>
                          <TableHead>Provider</TableHead>
                          <TableHead>Service</TableHead>
                          <TableHead>Date & Time</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookings.map((booking) => (
                          <TableRow key={booking.id}>
                            <TableCell className="font-medium">
                              {booking.customer_profile?.full_name || "Unknown"}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1 min-w-[180px]">
                                <span className="text-sm">
                                  {booking.provider_profile?.full_name || (
                                    <span className="text-muted-foreground italic">Unassigned</span>
                                  )}
                                </span>
                                <Select
                                  value={booking.provider_id || ""}
                                  onValueChange={(val) => assignProvider(booking.id, val)}
                                  disabled={assigningBooking === booking.id || booking.status === "completed" || booking.status === "cancelled"}
                                >
                                  <SelectTrigger className="h-7 text-xs">
                                    <SelectValue placeholder="Assign..." />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {providers
                                      .filter(
                                        (p) =>
                                          p.verification_status === "approved" &&
                                          p.service_categories?.name === booking.service_categories?.name
                                      )
                                      .map((p) => (
                                        <SelectItem key={p.id} value={p.id}>
                                          {p.profiles?.full_name || p.business_name || "Provider"}
                                        </SelectItem>
                                      ))}
                                    {providers.filter(
                                      (p) =>
                                        p.verification_status === "approved" &&
                                        p.service_categories?.name === booking.service_categories?.name
                                    ).length === 0 && (
                                      <div className="px-2 py-1.5 text-xs text-muted-foreground">
                                        No approved providers for this service
                                      </div>
                                    )}
                                  </SelectContent>
                                </Select>
                              </div>
                            </TableCell>
                            <TableCell>{booking.service_categories?.name || "Service"}</TableCell>
                            <TableCell>
                              {format(new Date(booking.scheduled_date), "MMM d")} at {booking.scheduled_time}
                            </TableCell>
                            <TableCell className="max-w-[150px] truncate">
                              {booking.address}
                            </TableCell>
                            <TableCell>{getStatusBadge(booking.status)}</TableCell>
                            <TableCell className="text-right">
                              {booking.total_amount
                                ? `KSh ${booking.total_amount.toLocaleString()}`
                                : "TBD"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Payments Tab */}
            <TabsContent value="payments">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    M-PESA Payments
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingData ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : payments.length === 0 ? (
                    <div className="text-center py-12">
                      <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                      <p className="text-muted-foreground">No payments yet.</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        M-PESA transactions will appear here once customers make bookings.
                      </p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Service</TableHead>
                          <TableHead>Phone</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Receipt</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {payments.map((payment) => (
                          <TableRow key={payment.id}>
                            <TableCell className="text-sm">
                              {format(new Date(payment.created_at), "MMM d, HH:mm")}
                            </TableCell>
                            <TableCell className="font-medium">
                              {payment.customer_name}
                            </TableCell>
                            <TableCell>{payment.service_name}</TableCell>
                            <TableCell className="font-mono text-sm">
                              {payment.phone_number}
                            </TableCell>
                            <TableCell>{getStatusBadge(payment.status)}</TableCell>
                            <TableCell className="font-mono text-sm">
                              {payment.mpesa_receipt_number || (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right font-semibold">
                              KSh {payment.amount.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
