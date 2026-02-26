import React, { useState } from 'react';
import { motion } from "framer-motion";
import { Plus, Search, X, Edit2, Trash2, BookOpen, Video, Image as ImageIcon } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { Learning_Legacy } from "@/types/models";
import ImageUpload from "@/components/ImageUpload";

const AdminLearning = () => {
  const { learning, addLearning, updateLearning, deleteLearning } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [editing, setEditing] = useState<Learning_Legacy | null>(null);
  const [isNew, setIsNew] = useState(false);

  const filtered = learning.filter(item =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.instructor?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const emptyLearning: Omit<Learning_Legacy, "id"> = {
    title: "",
    description: "",
    category: "Finance",
    difficultyLevel: "beginner",
    duration: "",
    imageUrl: "",
    videoUrl: "",
    resourceUrl: "",
    instructor: "",
    status: "published",
  };

  const openNew = () => {
    setEditing({ id: Date.now().toString(), ...emptyLearning });
    setIsNew(true);
  };

  const openEdit = (item: Learning_Legacy) => {
    setEditing({ ...item });
    setIsNew(false);
  };

  const handleSave = async () => {
    if (!editing) return;
    
    try {
      if (isNew) {
        await addLearning(editing);
      } else {
        await updateLearning(editing.id, editing);
      }
      setEditing(null);
      setIsNew(false);
    } catch (error) {
      console.error("Error saving learning:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this learning item?")) {
      try {
        await deleteLearning(id);
      } catch (error) {
        console.error("Error deleting learning:", error);
      }
    }
  };

  const update = (field: keyof Learning_Legacy, value: any) => {
    if (editing) {
      setEditing({ ...editing, [field]: value });
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Learning Management</h1>
        <button onClick={openNew} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity">
          <Plus size={18} /> Add Learning
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="text"
            placeholder="Search learning content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Learning List */}
      <div className="finance-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 font-semibold">Title</th>
                <th className="text-left p-4 font-semibold">Category</th>
                <th className="text-left p-4 font-semibold">Difficulty</th>
                <th className="text-left p-4 font-semibold">Instructor</th>
                <th className="text-left p-4 font-semibold">Type</th>
                <th className="text-left p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, i) => (
                <tr key={item.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {item.imageUrl && <ImageIcon size={16} className="text-blue-500" />}
                      {item.videoUrl && <Video size={16} className="text-red-500" />}
                      <span className="font-medium">{item.title}</span>
                    </div>
                  </td>
                  <td className="p-4 text-muted-foreground">{item.category}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      item.difficultyLevel === 'beginner' ? 'bg-green-100 text-green-800' :
                      item.difficultyLevel === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {item.difficultyLevel}
                    </span>
                  </td>
                  <td className="p-4 text-muted-foreground">{item.instructor}</td>
                  <td className="p-4">
                    <div className="flex gap-1">
                      {item.imageUrl && <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">Image</span>}
                      {item.videoUrl && <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs">Video</span>}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(item)} className="p-1.5 rounded hover:bg-muted">
                        <Edit2 size={15} />
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded hover:bg-destructive/10 text-destructive">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-card rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">{isNew ? "Add Learning" : "Edit Learning"}</h2>
                <button onClick={() => setEditing(null)} className="p-2 hover:bg-muted rounded-lg">
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Title</label>
                  <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.title} onChange={(e) => update("title", e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Category</label>
                  <select className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.category} onChange={(e) => update("category", e.target.value)}>
                    <option value="Finance">Finance</option>
                    <option value="Investing">Investing</option>
                    <option value="Stock Market">Stock Market</option>
                    <option value="Banking">Banking</option>
                    <option value="Business">Business</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Difficulty Level</label>
                  <select className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.difficultyLevel} onChange={(e) => update("difficultyLevel", e.target.value)}>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Duration</label>
                  <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.duration} onChange={(e) => update("duration", e.target.value)} placeholder="e.g., 2 hours, 5 days" />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Instructor</label>
                  <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.instructor} onChange={(e) => update("instructor", e.target.value)} />
                </div>
              </div>
              <div className="mt-4">
                <ImageUpload 
                  value={editing.imageUrl || ""} 
                  onChange={(url) => update("imageUrl", url)}
                  placeholder="Upload learning image or enter URL"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Video URL</label>
                  <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.videoUrl || ""} onChange={(e) => update("videoUrl", e.target.value)} placeholder="https://youtube.com/watch?v=..." />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Resource URL</label>
                  <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.resourceUrl} onChange={(e) => update("resourceUrl", e.target.value)} placeholder="https://example.com/resource" />
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-muted-foreground">Description</label>
                  <textarea className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm h-24 resize-none" value={editing.description} onChange={(e) => update("description", e.target.value)} placeholder="Learning content description..." />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setEditing(null)} className="px-4 py-2 border border-border rounded-lg font-medium hover:bg-muted">
                  Cancel
                </button>
                <button onClick={handleSave} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity">
                  {isNew ? "Add Learning" : "Save Changes"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminLearning;
