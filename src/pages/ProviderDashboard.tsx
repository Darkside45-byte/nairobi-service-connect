import { useState } from "react";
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
  CheckCircle,
  XCircle,
  DollarSign,
  TrendingUp,
  Star,
  Phone,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const mockJobs = [
  {
    id: "1",
    service: "Home Cleaning",
    customer: "Sarah W.",
    phone: "+254 7XX XXX XXX",
    date: "Jan 15, 2026",
    time: "10:00 AM",
    location: "Westlands, Nairobi",
    status: "pending",
    price: "KSh 3,500",
  },
  {
    id: "2",
    service: "Deep Cleaning",
    customer: "James O.",
    phone: "+254 7XX XXX XXX",
    date: "Jan 16, 2026",
    time: "02:00 PM",
    location: "Kilimani, Nairobi",
    status: "accepted",
    price: "KSh 5,000",
  },
  {
    id: "3",
    service: "Regular Cleaning",
    customer: "Grace M.",
    phone: "+254 7XX XXX XXX",
    date: "Jan 10, 2026",
    time: "09:00 AM",
    location: "Lavington, Nairobi",
    status: "completed",
    price: "KSh 2,500",
    rating: 5,
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case "accepted":
      return "bg-primary/10 text-primary";
    case "pending":
      return "bg-warning/10 text-warning";
    case "completed":
      return "bg-success/10 text-success";
    case "declined":
      return "bg-destructive/10 text-destructive";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const ProviderDashboard = () => {
  const [jobs, setJobs] = useState(mockJobs);
  const [activeTab, setActiveTab] = useState("pending");
  const { toast } = useToast();

  const handleAccept = (jobId: string) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === jobId ? { ...job, status: "accepted" } : job
      )
    );
    toast({
      title: "Job Accepted!",
      description: "The customer has been notified.",
    });
  };

  const handleDecline = (jobId: string) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === jobId ? { ...job, status: "declined" } : job
      )
    );
    toast({
      title: "Job Declined",
      description: "The job has been removed from your queue.",
    });
  };

  const handleComplete = (jobId: string) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === jobId ? { ...job, status: "completed" } : job
      )
    );
    toast({
      title: "Job Completed!",
      description: "Great work! Payment will be processed shortly.",
    });
  };

  const pendingJobs = jobs.filter((j) => j.status === "pending");
  const activeJobs = jobs.filter((j) => j.status === "accepted");
  const completedJobs = jobs.filter((j) => j.status === "completed");

  const totalEarnings = completedJobs.reduce((sum, job) => {
    const amount = parseInt(job.price.replace(/[^\d]/g, ""));
    return sum + amount;
  }, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8 md:py-12 bg-muted/30">
        <div className="container">
          {/* Welcome Section */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                  Provider Dashboard
                </h1>
                <Badge className="bg-success/10 text-success">Verified</Badge>
              </div>
              <p className="text-muted-foreground">
                Welcome back, Mary! Manage your jobs and earnings.
              </p>
            </div>
            <Button variant="accent">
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
                <p className="text-2xl font-bold text-foreground">
                  {pendingJobs.length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <p className="text-muted-foreground text-sm">Active Jobs</p>
                </div>
                <p className="text-2xl font-bold text-primary">
                  {activeJobs.length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <p className="text-muted-foreground text-sm">Completed</p>
                </div>
                <p className="text-2xl font-bold text-success">
                  {completedJobs.length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign className="h-4 w-4 text-accent" />
                  <p className="text-muted-foreground text-sm">Total Earnings</p>
                </div>
                <p className="text-2xl font-bold text-foreground">
                  KSh {totalEarnings.toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Jobs */}
          <Card>
            <CardHeader>
              <CardTitle>My Jobs</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6">
                  <TabsTrigger value="pending">
                    Pending ({pendingJobs.length})
                  </TabsTrigger>
                  <TabsTrigger value="active">
                    Active ({activeJobs.length})
                  </TabsTrigger>
                  <TabsTrigger value="completed">
                    Completed ({completedJobs.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="space-y-4">
                  {pendingJobs.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">
                        No pending jobs at the moment
                      </p>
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
                      <p className="text-muted-foreground">
                        No active jobs
                      </p>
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
                      <p className="text-muted-foreground">
                        No completed jobs yet
                      </p>
                    </div>
                  ) : (
                    completedJobs.map((job) => (
                      <JobCard key={job.id} job={job} showRating />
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

interface JobCardProps {
  job: (typeof mockJobs)[0];
  onAccept?: () => void;
  onDecline?: () => void;
  onComplete?: () => void;
  showContact?: boolean;
  showRating?: boolean;
}

const JobCard = ({
  job,
  onAccept,
  onDecline,
  onComplete,
  showContact,
  showRating,
}: JobCardProps) => {
  return (
    <div className="flex flex-col gap-4 p-4 rounded-xl border border-border bg-card hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-foreground">{job.service}</h3>
          <p className="text-sm text-muted-foreground">Customer: {job.customer}</p>
        </div>
        <Badge className={getStatusColor(job.status)}>
          {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
        </Badge>
      </div>

      {/* Details */}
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

      {/* Rating */}
      {showRating && job.rating && (
        <div className="flex items-center gap-1">
          {Array.from({ length: job.rating }).map((_, i) => (
            <Star key={i} className="h-4 w-4 fill-accent text-accent" />
          ))}
          <span className="text-sm text-muted-foreground ml-1">
            Customer rating
          </span>
        </div>
      )}

      {/* Footer */}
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
