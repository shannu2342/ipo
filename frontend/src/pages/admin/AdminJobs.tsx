import { useState } from "react";
import { useData } from "@/contexts/DataContext";
import { Plus, Pencil, Trash2, X, Image as ImageIcon, Video } from "lucide-react";
import { Job } from "@/data/mockData";
import ImageUpload from "@/components/ImageUpload";

const emptyJob: Omit<Job, "id"> = {
  title: "", company: "", location: "", category: "Finance", type: "Full-time",
  salary: "", postedDate: "", applyLink: "#", description: "", imageUrl: "", videoUrl: "",
};

const AdminJobs = () => {
  const { jobs, addJob, updateJob, deleteJob, jobCategories, jobLocations } = useData();
  const [editing, setEditing] = useState<Job | null>(null);
  const [isNew, setIsNew] = useState(false);

  const openNew = () => { setEditing({ id: Date.now().toString(), ...emptyJob }); setIsNew(true); };
  const openEdit = (job: Job) => { setEditing({ ...job }); setIsNew(false); };
  const handleSave = () => {
    if (!editing) return;

    if (isNew) {
      addJob(editing);
    } else {
      updateJob(editing.id, editing);
    }

    setEditing(null);
  };
  const handleDelete = (id: string) => { if (confirm("Delete this job?")) deleteJob(id); };
  const update = (field: keyof Job, value: string) => setEditing((prev) => prev ? { ...prev, [field]: value } : null);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-foreground">Manage Jobs</h1>
        <button onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
          <Plus size={16} /> Add Job
        </button>
      </div>

      <div className="finance-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-4 py-3 font-semibold">Media</th>
                <th className="text-left px-4 py-3 font-semibold">Title</th>
                <th className="text-left px-4 py-3 font-semibold">Company</th>
                <th className="text-left px-4 py-3 font-semibold">Location</th>
                <th className="text-left px-4 py-3 font-semibold">Type</th>
                <th className="text-left px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {job.imageUrl && (
                        <img 
                          src={job.imageUrl} 
                          alt={job.title}
                          className="w-12 h-12 object-cover rounded-lg"
                          onError={(e) => {
                            e.currentTarget.src = "/placeholder.svg";
                          }}
                        />
                      )}
                      {job.videoUrl && (
                        <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                          <Video size={16} className="text-red-600" />
                        </div>
                      )}
                      {!job.imageUrl && !job.videoUrl && (
                        <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                          <ImageIcon size={16} className="text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium">{job.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">{job.company}</td>
                  <td className="px-4 py-3 text-muted-foreground">{job.location}</td>
                  <td className="px-4 py-3"><span className="badge-success">{job.type}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(job)} className="p-1.5 rounded hover:bg-muted"><Pencil size={15} /></button>
                      <button onClick={() => handleDelete(job.id)} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-card rounded-xl border border-border p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-display font-bold">{isNew ? "Add Job" : "Edit Job"}</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground">Job Title</label>
                <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.title} onChange={(e) => update("title", e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Company</label>
                <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.company} onChange={(e) => update("company", e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Location</label>
                <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.location} onChange={(e) => update("location", e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Category</label>
                <select className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.category} onChange={(e) => update("category", e.target.value)}>
                  {jobCategories.filter((c) => c !== "All").map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Type</label>
                <select className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.type} onChange={(e) => update("type", e.target.value)}>
                  <option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Salary</label>
                <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.salary} onChange={(e) => update("salary", e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Apply Link</label>
                <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.applyLink} onChange={(e) => update("applyLink", e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Posted Date</label>
                <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.postedDate} onChange={(e) => update("postedDate", e.target.value)} />
              </div>
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground">Description</label>
                <textarea rows={3} className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.description} onChange={(e) => update("description", e.target.value)} />
              </div>
              <div className="col-span-2">
                <ImageUpload 
                  value={editing.imageUrl} 
                  onChange={(url) => update("imageUrl", url)}
                  placeholder="Upload job image or enter URL"
                />
              </div>
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground">Video URL</label>
                <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.videoUrl} onChange={(e) => update("videoUrl", e.target.value)} placeholder="https://youtube.com/watch?v=..." />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={handleSave} className="flex-1 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm">Save</button>
              <button onClick={() => setEditing(null)} className="flex-1 py-2.5 rounded-lg bg-muted text-foreground font-semibold text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminJobs;
