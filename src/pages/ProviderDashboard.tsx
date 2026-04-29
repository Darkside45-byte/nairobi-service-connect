import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  DollarSign,
  TrendingUp,
  Phone,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Navigate } from "react-router-dom";

interface Job {
  id: string;
  service: string;
  customer: string;
  phone: string;
  date: string;
  time: string;
  location: string;
  status: string;
  price: string;
  amount: number;
}

interface Withdrawal {
  id: string;
  amount: number;
  phone_number: string;
  status: string;
  created_at: string;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "accepted":
    case "in_progress":
      return "bg-primary/10 text-primary";
    case "pending":
      return "bg-warning/10 text-warning";
    case "completed":
      return "bg-success/10 text-success";
    case "declined":
    case "cancelled":
    case "failed":
      return "bg-destructive/10 text-destructive";
    case "processing":
      return "bg-primary/10 text-primary";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const ProviderDashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [providerId, setProviderId] = useState<string | null>(null);
  const [providerName, setProviderName] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("pending");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawPhone, setWithdrawPhone] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data: provider } = await supabase
        .from("providers")
        .select("id, business_name, verification_status")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!provider) {
        setLoading(false);
        return;
      }

      setProviderId(provider.id);
      setProviderName(provider.business_name || "Provider");
      setVerificationStatus(provider.verification_status);

      const { data: bookings } = await supabase
        .from("bookings")
        .select(
          "id, status, scheduled_date, scheduled_time, address, total_amount, customer_id, service_category_id"
        )
        .eq("provider_id", provider.id)
        .order("scheduled_date", { ascending: false });

      if (bookings && bookings.length > 0) {
        const customerIds = [...new Set(bookings.map((b) => b.customer_id))];
        const categoryIds = [...new Set(bookings.map((b) => b.service_category_id))];

        const [{ data: profiles }, { data: cats }] = await Promise.all([
          supabase.from("profiles").select("user_id, full_name, phone").in("user_id", customerIds),
          supabase.from("service_categories").select("id, name").in("id", categoryIds),
        ]);

        const profileMap = new Map(profiles?.map((p) => [p.user_id, p]) || []);
        const catMap = new Map(cats?.map((c) => [c.id, c.name]) || []);

        setJobs(
          bookings.map((b) => {
            const prof = profileMap.get(b.customer_id);
            const amt = b.total_amount || 0;
            return {
              id: b.id,
              service: catMap.get(b.service_category_id) || "Service",
              customer: prof?.full_name || "Customer",
              phone: prof?.phone || "N/A",
              date: new Date(b.scheduled_date).toLocaleDateString("en-KE", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
              time: b.scheduled_time,
              location: b.address,
              status: b.status,
              price: `KSh ${amt.toLocaleString()}`,
              amount: amt,
            };
          })
        );
      } else {
        setJobs([]);
      }

      const { data: wd } = await supabase
        .from("withdrawals")
        .select("id, amount, phone_number, status, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setWithdrawals(wd || []);
    } catch (err) {
      console.error("Error loading provider data:", err);
      toast({
        title: "Error loading data",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const updateBookingStatus = async (jobId: string, status: string, successMsg: string) => {
    const { error } = await supabase
      .from("bookings")
      .update({ status })
      .eq("id", jobId);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      return;
    }
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status } : j)));
    toast({ title: successMsg });
  };

  const handleAccept = (id: string) =>
    updateBookingStatus(id, "accepted", "Job accepted! The customer has been notified.");
  const handleDecline = (id: string) =>
    updateBookingStatus(id, "declined", "Job declined.");
  const handleComplete = (id: string) =>
    updateBookingStatus(id, "completed", "Job marked as complete!");

  const pendingJobs = jobs.filter((j) => j.status === "pending");
  const activeJobs = jobs.filter((j) => j.status === "accepted" || j.status === "in_progress");
  const completedJobs = jobs.filter((j) => j.status === "completed");

  const totalEarnings = completedJobs.reduce((sum, job) => sum + job.amount, 0);
  const totalWithdrawn = withdrawals
    .filter((w) => w.status === "completed" || w.status === "processing" || w.status === "pending")
    .reduce((sum, w) => sum + w.amount, 0);
  const availableBalance = Math.max(0, totalEarnings - totalWithdrawn);

  const handleWithdraw = async () => {
    if (!user || !providerId) return;
    const amt = parseInt(withdrawAmount, 10);
    if (!amt || amt < 100) {
      toast({
        title: "Invalid amount",
        description: "Minimum withdrawal is KSh 100.",
        variant: "destructive",
      });
      return;
    }
    if (amt > availableBalance) {
      toast({
        title: "Insufficient balance",
        description: `You can withdraw up to KSh ${availableBalance.toLocaleString()}.`,
        variant: "destructive",
      });
      return;
    }
    const phone = withdrawPhone.trim();
    if (!/^(\+?254|0)7\d{8}$/.test(phone)) {
      toast({
        title: "Invalid phone number",
        description: "Use a valid Safaricom number e.g. 07XXXXXXXX.",
        variant: "destructive",
      });
      return;
    }

    setWithdrawing(true);
    const { error } = await supabase.from("withdrawals").insert({
      provider_id: providerId,
      user_id: user.id,
      amount: amt,
      phone_number: phone,
      status: "pending",
    });
    setWithdrawing(false);

    if (error) {
      toast({
        title: "Withdrawal failed",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Withdrawal requested!",
      description: `KSh ${amt.toLocaleString()} will be sent to ${phone} via M-PESA within 24 hours.`,
    });
    setWithdrawOpen(false);
    setWithdrawAmount("");
    setWithdrawPhone("");
    loadData();
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8 md:py-12 bg-muted/30">
        <div className="container">
          {/* Welcome Section */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                  Provider Dashboard
                </h1>
                <Badge className={getStatusColor(verificationStatus === "approved" ? "completed" : verificationStatus)}>
                  {verificationStatus === "approved" ? "Verified" : verificationStatus.charAt(0).toUpperCase() + verificationStatus.slice(1)}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                Welcome back, {providerName}! Manage your jobs and earnings.
              </p>
            </div>
            <Button
              variant="accent"
              onClick={() => {
                setWithdrawAmount(String(availableBalance));
                setWithdrawOpen(true);
              }}
              disabled={availableBalance <= 0}
            >
              <DollarSign className="mr-2 h-4 w-4" />
              Withdraw Earnings
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="h-4 w-4 text-warning" />
                  <p className="text-muted-foreground text-sm">Pending Jobs</p>
                </div>
                <p className="text-2xl font-bold text-foreground">{pendingJobs.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <p className="text-muted-foreground text-sm">Active Jobs</p>
                </div>
                <p className="text-2xl font-bold text-primary">{activeJobs.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <p className="text-muted-foreground text-sm">Completed</p>
                </div>
                <p className="text-2xl font-bold text-success">{completedJobs.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign className="h-4 w-4 text-accent" />
                  <p className="text-muted-foreground text-sm">Available Balance</p>
                </div>
                <p className="text-2xl font-bold text-foreground">
                  KSh {availableBalance.toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Jobs */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>My Jobs</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : !providerId ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">
                    You don't have a provider profile yet.
                  </p>
                  <Button asChild>
                    <a href="/provider-signup">Become a Provider</a>
                  </Button>
                </div>
              ) : (
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="mb-6">
                    <TabsTrigger value="pending">Pending ({pendingJobs.length})</TabsTrigger>
                    <TabsTrigger value="active">Active ({activeJobs.length})</TabsTrigger>
                    <TabsTrigger value="completed">Completed ({completedJobs.length})</TabsTrigger>
                  </TabsList>

                  <TabsContent value="pending" className="space-y-4">
                    {pendingJobs.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-muted-foreground">No pending jobs at the moment</p>
                      </div>
                    ) : (
                      pendingJobs.map((job) => (
                        <JobCard
                          key={job.id}
                          job={job}
                          onAccept={() => handleAccept(job.id)}
                          onDecline={() => handleDecline(job.id)}
                        />
                      ))
                    )}
                  </TabsContent>

                  <TabsContent value="active" className="space-y-4">
                    {activeJobs.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-muted-foreground">No active jobs</p>
                      </div>
                    ) : (
                      activeJobs.map((job) => (
                        <JobCard
                          key={job.id}
                          job={job}
                          onComplete={() => handleComplete(job.id)}
                          showContact
                        />
                      ))
                    )}
                  </TabsContent>

                  <TabsContent value="completed" className="space-y-4">
                    {completedJobs.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-muted-foreground">No completed jobs yet</p>
                      </div>
                    ) : (
                      completedJobs.map((job) => <JobCard key={job.id} job={job} />)
                    )}
                  </TabsContent>
                </Tabs>
              )}
            </CardContent>
          </Card>

          {/* Withdrawal History */}
          <Card>
            <CardHeader>
              <CardTitle>Withdrawal History</CardTitle>
            </CardHeader>
            <CardContent>
              {withdrawals.length === 0 ? (
                <p className="text-muted-foreground text-center py-6">
                  No withdrawals yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {withdrawals.map((w) => (
                    <div
                      key={w.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-border"
                    >
                      <div>
                        <p className="font-semibold text-foreground">
                          KSh {w.amount.toLocaleString()}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          To {w.phone_number} ·{" "}
                          {new Date(w.created_at).toLocaleDateString("en-KE")}
                        </p>
                      </div>
                      <Badge className={getStatusColor(w.status)}>
                        {w.status.charAt(0).toUpperCase() + w.status.slice(1)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />

      {/* Withdraw Dialog */}
      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Withdraw Earnings</DialogTitle>
            <DialogDescription>
              Available balance:{" "}
              <span className="font-semibold text-foreground">
                KSh {availableBalance.toLocaleString()}
              </span>
              . Funds are sent to your M-PESA within 24 hours.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (KSh)</Label>
              <Input
                id="amount"
                type="number"
                min={100}
                max={availableBalance}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="e.g. 1000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">M-PESA Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={withdrawPhone}
                onChange={(e) => setWithdrawPhone(e.target.value)}
                placeholder="07XXXXXXXX"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setWithdrawOpen(false)} disabled={withdrawing}>
              Cancel
            </Button>
            <Button onClick={handleWithdraw} disabled={withdrawing}>
              {withdrawing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Request Withdrawal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

interface JobCardProps {
  job: Job;
  onAccept?: () => void;
  onDecline?: () => void;
  onComplete?: () => void;
  showContact?: boolean;
}

const JobCard = ({ job, onAccept, onDecline, onComplete, showContact }: JobCardProps) => {
  return (
    <div className="flex flex-col gap-4 p-4 rounded-xl border border-border bg-card hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-foreground">{job.service}</h3>
          <p className="text-sm text-muted-foreground">Customer: {job.customer}</p>
        </div>
        <Badge className={getStatusColor(job.status)}>
          {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Calendar className="h-4 w-4" />
          {job.date}
        </div>
        <div className="flex items-center gap-1">
          <Clock className="h-4 w-4" />
          {job.time}
        </div>
        <div className="flex items-center gap-1">
          <MapPin className="h-4 w-4" />
          {job.location}
        </div>
        {showContact && (
          <div className="flex items-center gap-1">
            <Phone className="h-4 w-4" />
            {job.phone}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-border">
        <span className="font-semibold text-foreground text-lg">{job.price}</span>
        <div className="flex gap-2">
          {onDecline && (
            <Button variant="outline" size="sm" onClick={onDecline}>
              <XCircle className="mr-1 h-4 w-4" />
              Decline
            </Button>
          )}
          {onAccept && (
            <Button size="sm" onClick={onAccept}>
              <CheckCircle className="mr-1 h-4 w-4" />
              Accept
            </Button>
          )}
          {onComplete && (
            <Button size="sm" className="bg-success hover:bg-success/90" onClick={onComplete}>
              <CheckCircle className="mr-1 h-4 w-4" />
              Mark Complete
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProviderDashboard;
