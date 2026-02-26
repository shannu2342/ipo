import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  ipoService, 
  gmpService, 
  newsService, 
  jobService, 
  referralService, 
  affiliateService, 
  statsService,
  profileService 
} from "@/lib/dataService";
import { authService } from "@/lib/authService";
import { analyticsService } from "@/lib/analyticsService";
import { storageService } from "@/lib/storageService";
import { IPO, News, Job, AffiliateLink, DashboardStats } from "@/types/models";

// IPO Hooks
export const useIpos = () => {
  return useQuery({
    queryKey: ["ipos"],
    queryFn: () => ipoService.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 2 * 60 * 1000, // 2 minutes
  });
};

export const useIpo = (id: string) => {
  return useQuery({
    queryKey: ["ipo", id],
    queryFn: () => ipoService.getById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

export const useIposByStatus = (status: string) => {
  return useQuery({
    queryKey: ["ipos", "status", status],
    queryFn: () => ipoService.getByStatus(status),
    enabled: !!status && status !== "All",
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateIpo = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ipoService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ipos"] });
    },
  });
};

export const useUpdateIpo = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<IPO> }) => 
      ipoService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["ipos"] });
      queryClient.invalidateQueries({ queryKey: ["ipo", id] });
    },
  });
};

export const useDeleteIpo = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ipoService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ipos"] });
    },
  });
};

// GMP Hooks
export const useGmpHistory = (ipoId: string) => {
  return useQuery({
    queryKey: ["gmp", "history", ipoId],
    queryFn: () => gmpService.getByIpoId(ipoId),
    enabled: !!ipoId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};

export const useLatestGmp = (ipoId: string) => {
  return useQuery({
    queryKey: ["gmp", "latest", ipoId],
    queryFn: () => gmpService.getLatestGmp(ipoId),
    enabled: !!ipoId,
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 30 * 1000, // 30 seconds for real-time updates
  });
};

export const useCreateGmpEntry = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: gmpService.create,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["gmp", "history", variables.ipo_id] });
      queryClient.invalidateQueries({ queryKey: ["gmp", "latest", variables.ipo_id] });
    },
  });
};

// News Hooks
export const useNews = () => {
  return useQuery({
    queryKey: ["news"],
    queryFn: () => newsService.getAll(),
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000, // 5 minutes
  });
};

export const useNewsItem = (id: string) => {
  return useQuery({
    queryKey: ["news", id],
    queryFn: () => newsService.getById(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useNewsByCategory = (category: string) => {
  return useQuery({
    queryKey: ["news", "category", category],
    queryFn: () => newsService.getByCategory(category),
    enabled: !!category && category !== "All",
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateNews = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: newsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });
};

export const useUpdateNews = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<News> }) => 
      newsService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["news"] });
      queryClient.invalidateQueries({ queryKey: ["news", id] });
    },
  });
};

export const useDeleteNews = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: newsService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });
};

// Jobs Hooks
export const useJobs = () => {
  return useQuery({
    queryKey: ["jobs"],
    queryFn: () => jobService.getAll(),
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchInterval: 10 * 60 * 1000, // 10 minutes
  });
};

export const useJob = (id: string) => {
  return useQuery({
    queryKey: ["job", id],
    queryFn: () => jobService.getById(id),
    enabled: !!id,
    staleTime: 15 * 60 * 1000, // 15 minutes
  });
};

export const useJobsByCategory = (category: string) => {
  return useQuery({
    queryKey: ["jobs", "category", category],
    queryFn: () => jobService.getByCategory(category),
    enabled: !!category && category !== "All",
    staleTime: 10 * 60 * 1000,
  });
};

export const useJobsByLocation = (location: string) => {
  return useQuery({
    queryKey: ["jobs", "location", location],
    queryFn: () => jobService.getByLocation(location),
    enabled: !!location && location !== "All",
    staleTime: 10 * 60 * 1000,
  });
};

export const useCreateJob = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: jobService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
};

export const useUpdateJob = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Job> }) => 
      jobService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["job", id] });
    },
  });
};

export const useDeleteJob = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: jobService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
};

// Affiliate Links Hooks
export const useAffiliateLinks = () => {
  return useQuery({
    queryKey: ["affiliates"],
    queryFn: () => affiliateService.getAll(),
    staleTime: 15 * 60 * 1000, // 15 minutes
    refetchInterval: 15 * 60 * 1000, // 15 minutes
  });
};

export const useCreateAffiliate = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: affiliateService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["affiliates"] });
    },
  });
};

export const useUpdateAffiliate = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AffiliateLink> }) => 
      affiliateService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["affiliates"] });
    },
  });
};

export const useDeleteAffiliate = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: affiliateService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["affiliates"] });
    },
  });
};

// Referral Hooks
export const useReferral = (userId: string) => {
  return useQuery({
    queryKey: ["referral", userId],
    queryFn: () => referralService.getByUserId(userId),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateReferral = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (userId: string) => referralService.create(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ["referral", userId] });
    },
  });
};

// Dashboard Stats Hooks
export const useDashboardStats = () => {
  return useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: () => statsService.get(),
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 2 * 60 * 1000, // 2 minutes
  });
};

// Analytics Hooks
export const useAnalytics = () => {
  return useQuery({
    queryKey: ["analytics"],
    queryFn: () => analyticsService.getAnalytics(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 5 * 60 * 1000, // 5 minutes
  });
};

export const useIpoPerformance = () => {
  return useQuery({
    queryKey: ["analytics", "ipo-performance"],
    queryFn: () => analyticsService.getIpoPerformance(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useUserEngagement = () => {
  return useQuery({
    queryKey: ["analytics", "user-engagement"],
    queryFn: () => analyticsService.getUserEngagement(),
    staleTime: 15 * 60 * 1000, // 15 minutes
  });
};

// Auth Hooks
export const useAuth = () => {
  const queryClient = useQueryClient();
  
  const { data, error, isLoading } = useQuery({
    queryKey: ["auth", "user"],
    queryFn: () => authService.getCurrentUser(),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const login = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authService.signIn(email, password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "user"] });
    },
  });

  const logout = useMutation({
    mutationFn: () => authService.signOut(),
    onSuccess: () => {
      queryClient.clear();
      queryClient.invalidateQueries({ queryKey: ["auth", "user"] });
    },
  });

  return {
    user: data?.user,
    profile: data?.profile,
    isLoading,
    error,
    login: login.mutateAsync,
    logout: logout.mutateAsync,
    isAdmin: data?.profile?.role === 'admin' || data?.profile?.role === 'super_admin',
    isSuperAdmin: data?.profile?.role === 'super_admin',
  };
};

// Profile Hooks
export const useProfile = (userId: string) => {
  return useQuery({
    queryKey: ["profile", userId],
    queryFn: () => profileService.getByUserId(userId),
    enabled: !!userId,
    staleTime: 10 * 60 * 1000,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: any }) =>
      profileService.update(userId, data),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["profile", userId] });
    },
  });
};

// Storage Hooks
export const useFileUpload = () => {
  return useMutation({
    mutationFn: ({ file, bucket, folder }: { file: File; bucket?: string; folder?: string }) =>
      storageService.uploadFile(file, bucket, folder),
  });
};

export const useFileDelete = () => {
  return useMutation({
    mutationFn: ({ path, bucket }: { path: string; bucket?: string }) =>
      storageService.deleteFile(path, bucket),
  });
};

// Real-time subscription hook for GMP updates
export const useGmpRealtime = (callback: (payload: any) => void) => {
  const subscriptionRef = React.useRef<any>(null);

  React.useEffect(() => {
    subscriptionRef.current = gmpService.subscribeToGmpUpdates(callback);

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
      }
    };
  }, [callback]);

  return subscriptionRef.current;
};
