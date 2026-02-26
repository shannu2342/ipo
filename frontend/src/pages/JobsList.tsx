import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Briefcase, ExternalLink } from "lucide-react";
import { useData } from "@/contexts/DataContext";

const JobsList = () => {
  const { jobs, jobCategories, jobLocations } = useData();
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("All");

  const filtered = jobs.filter((j) => {
    const catMatch = category === "All" || j.category === category;
    const locMatch = location === "All" || j.location === location;
    return catMatch && locMatch;
  });

  return (
    <div className="py-10 md:py-14">
      <div className="container mx-auto px-4">
        <h1 className="section-title mb-2">Jobs & Learning</h1>
        <p className="text-muted-foreground mb-8 max-w-xl">Explore latest job openings and financial learning resources including IPO basics, stock market guides, and career development content.</p>

        <div className="flex flex-wrap gap-6 mb-8">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-2 block">Category</label>
            <div className="flex gap-2 flex-wrap">
              {jobCategories.map((cat) => (
                <button key={cat} onClick={() => setCategory(cat)} className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${category === cat ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{cat}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-2 block">Location</label>
            <div className="flex gap-2 flex-wrap">
              {jobLocations.map((loc) => (
                <button key={loc} onClick={() => setLocation(loc)} className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${location === loc ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{loc}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((job, i) => (
            <motion.div key={job.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="finance-card p-5">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-display font-semibold text-foreground">{job.title}</h3>
                <span className="badge-success shrink-0">{job.type}</span>
              </div>
              <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1"><Briefcase size={14} /> {job.company}</p>
              <p className="text-sm text-muted-foreground mb-3 flex items-center gap-1"><MapPin size={14} /> {job.location}</p>
              <p className="text-sm text-muted-foreground mb-4">{job.description}</p>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground">{job.salary}</span>
                <a href={job.applyLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-secondary hover:underline">Apply Now <ExternalLink size={14} /></a>
              </div>
              <p className="text-xs text-muted-foreground mt-3">Posted: {job.postedDate}</p>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && <div className="text-center py-12 text-muted-foreground">No jobs found matching your filters.</div>}

        <div className="mt-8 p-4 rounded-lg bg-muted/50 border border-border">
          <p className="text-xs text-muted-foreground leading-relaxed"><strong>Disclaimer:</strong> Job listings are collected from publicly available sources. We do not guarantee job availability, employer authenticity, or hiring outcomes.</p>
        </div>
      </div>
    </div>
  );
};

export default JobsList;
