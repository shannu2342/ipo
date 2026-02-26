import { useData } from "@/contexts/DataContext";
import { TrendingUp, Newspaper, Briefcase, LinkIcon } from "lucide-react";

const AdminDashboard = () => {
  const { ipos, news, jobs, affiliates } = useData();

  const stats = [
    { label: "Total IPOs", value: ipos.length, icon: TrendingUp, color: "text-secondary" },
    { label: "News Articles", value: news.length, icon: Newspaper, color: "text-info" },
    { label: "Job Listings", value: jobs.length, icon: Briefcase, color: "text-success" },
    { label: "Affiliate Links", value: affiliates.length, icon: LinkIcon, color: "text-accent" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="finance-card p-5">
            <s.icon size={22} className={s.color + " mb-2"} />
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <p className="text-3xl font-display font-bold text-foreground">{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
