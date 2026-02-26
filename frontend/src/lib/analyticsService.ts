import {
  ipoService,
  gmpService,
  newsService,
  jobService,
  referralService,
  profileService,
  statsService,
} from "./dataService";
import { DashboardStats } from "@/types/models";

export interface AnalyticsData {
  totalIpos: number;
  activeIpos: number;
  upcomingIpos: number;
  closedIpos: number;
  totalNews: number;
  publishedNews: number;
  totalJobs: number;
  activeJobs: number;
  totalReferrals: number;
  totalEarnings: number;
  recentActivity: ActivityItem[];
  gmpTrends: GmpTrendData[];
}

export interface ActivityItem {
  id: string;
  type: "ipo" | "news" | "job" | "gmp";
  title: string;
  description: string;
  timestamp: string;
}

export interface GmpTrendData {
  ipoId: string;
  ipoName: string;
  currentGmp: number;
  previousGmp: number;
  change: number;
  changePercent: number;
  trend: "up" | "down" | "stable";
}

export const analyticsService = {
  async getAnalytics(): Promise<AnalyticsData> {
    try {
      const [ipos, news, jobs, referrals] = await Promise.all([
        ipoService.getAll(),
        newsService.getAllAdmin(),
        jobService.getAllAdmin(),
        referralService.getAll(),
      ]);

      const gmpHistory = (
        await Promise.all(ipos.map((ipo) => gmpService.getHistory(ipo.id)))
      ).flat();

      const totalIpos = ipos.length;
      const activeIpos = ipos.filter((ipo) => ipo.status === "ongoing").length;
      const upcomingIpos = ipos.filter((ipo) => ipo.status === "upcoming").length;
      const closedIpos = ipos.filter((ipo) => ipo.status === "closed").length;

      const totalNews = news.length;
      const publishedNews = news.filter((item) => item.status === "published").length;

      const totalJobs = jobs.length;
      const activeJobs = jobs.filter((job) => job.status === "active").length;

      const totalReferrals = referrals.length;
      const totalEarnings = referrals.reduce((sum, ref) => sum + Number(ref.earnings || 0), 0);

      const recentActivity = this.getRecentActivity(ipos, news, jobs, gmpHistory);
      const gmpTrends = this.calculateGmpTrends(gmpHistory, ipos);

      await this.updateDashboardStats({
        total_ipos: totalIpos,
        active_ipos: activeIpos,
        total_news: totalNews,
        total_jobs: totalJobs,
        total_referrals: totalReferrals,
        total_earnings: totalEarnings,
      });

      return {
        totalIpos,
        activeIpos,
        upcomingIpos,
        closedIpos,
        totalNews,
        publishedNews,
        totalJobs,
        activeJobs,
        totalReferrals,
        totalEarnings,
        recentActivity,
        gmpTrends,
      };
    } catch (error) {
      console.error("Error fetching analytics:", error);
      throw error;
    }
  },

  getRecentActivity(ipos: any[], news: any[], jobs: any[], gmpHistory: any[]): ActivityItem[] {
    const activities: ActivityItem[] = [];

    ipos.slice(0, 5).forEach((ipo) => {
      activities.push({
        id: `ipo-${ipo.id}`,
        type: "ipo",
        title: `IPO: ${ipo.company_name}`,
        description: `Status: ${ipo.status}`,
        timestamp: ipo.created_at || new Date().toISOString(),
      });
    });

    news.slice(0, 5).forEach((item) => {
      activities.push({
        id: `news-${item.id}`,
        type: "news",
        title: item.title,
        description: "News article published",
        timestamp: item.created_at,
      });
    });

    jobs.slice(0, 5).forEach((job) => {
      activities.push({
        id: `job-${job.id}`,
        type: "job",
        title: job.title,
        description: `Job posting: ${job.company || "Company"}`,
        timestamp: job.created_at,
      });
    });

    gmpHistory.slice(0, 5).forEach((gmp) => {
      activities.push({
        id: `gmp-${gmp.id}`,
        type: "gmp",
        title: "GMP Update",
        description: `GMP value: ₹${gmp.gmp_value}`,
        timestamp: gmp.date,
      });
    });

    return activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);
  },

  calculateGmpTrends(gmpHistory: any[], ipos: any[]): GmpTrendData[] {
    const trends: GmpTrendData[] = [];

    const gmpByIpo = gmpHistory.reduce((acc, gmp) => {
      if (!acc[gmp.ipo_id]) acc[gmp.ipo_id] = [];
      acc[gmp.ipo_id].push(gmp);
      return acc;
    }, {} as Record<string, any[]>);

    Object.keys(gmpByIpo).forEach((ipoId) => {
      const history = gmpByIpo[ipoId].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      const ipo = ipos.find((item) => item.id === ipoId);

      if (history.length >= 2 && ipo) {
        const current = history[0];
        const previous = history[1];
        const change = Number(current.gmp_value) - Number(previous.gmp_value);
        const previousValue = Number(previous.gmp_value);
        const changePercent = previousValue > 0 ? (change / previousValue) * 100 : 0;

        let trend: "up" | "down" | "stable" = "stable";
        if (change > 0) trend = "up";
        if (change < 0) trend = "down";

        trends.push({
          ipoId,
          ipoName: ipo.company_name,
          currentGmp: Number(current.gmp_value),
          previousGmp: Number(previous.gmp_value),
          change,
          changePercent,
          trend,
        });
      }
    });

    return trends
      .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
      .slice(0, 10);
  },

  async updateDashboardStats(stats: Partial<DashboardStats>) {
    try {
      const existingStats = await statsService.get();
      await statsService.update({
        ...existingStats,
        ...stats,
        last_updated: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Error updating dashboard stats:", error);
    }
  },

  async getRealtimeStats() {
    return statsService.get();
  },

  async getIpoPerformance() {
    const ipos = await ipoService.getAll();

    const withGmpHistory = await Promise.all(
      ipos.map(async (ipo) => ({
        ...ipo,
        ipo_gmp_history: await gmpService.getHistory(ipo.id),
      }))
    );

    return withGmpHistory;
  },

  async getUserEngagement() {
    const [referrals, profiles] = await Promise.all([
      referralService.getAll(),
      profileService.getAll(),
    ]);

    const totalJoinedUsers = referrals.reduce((sum, ref) => sum + Number(ref.joined_users || 0), 0);
    const totalEarnings = referrals.reduce((sum, ref) => sum + Number(ref.earnings || 0), 0);
    const totalUsers = profiles.length;
    const adminUsers = profiles.filter(
      (profile) => profile.role === "admin" || profile.role === "super_admin"
    ).length;

    return {
      totalUsers,
      adminUsers,
      totalJoinedUsers,
      totalEarnings,
      avgEarningsPerUser: totalUsers > 0 ? totalEarnings / totalUsers : 0,
    };
  },
};
