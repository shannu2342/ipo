import { useState } from "react";
import { useData } from "@/contexts/DataContext";
import { Plus, Pencil, Trash2, X, Image as ImageIcon } from "lucide-react";
import { NewsItem } from "@/data/mockData";
import ImageUpload from "@/components/ImageUpload";

const emptyNews: Omit<NewsItem, "id"> = {
  title: "", summary: "", content: "", category: "English", date: "", image: "", author: "", videoUrl: "",
};

const AdminNews = () => {
  const { news, addNews, updateNews, deleteNews } = useData();
  const [editing, setEditing] = useState<NewsItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  // Only allow English and Telugu categories
  const restrictedCategories = ["English", "Telugu"];

  const openNew = () => { setEditing({ id: Date.now().toString(), ...emptyNews }); setIsNew(true); };
  const openEdit = (item: NewsItem) => { setEditing({ ...item }); setIsNew(false); };
  const handleSave = () => {
    if (!editing) return;

    if (isNew) {
      addNews(editing);
    } else {
      updateNews(editing.id, editing);
    }

    setEditing(null);
  };
  const handleDelete = (id: string) => { if (confirm("Delete this article?")) deleteNews(id); };
  const update = (field: keyof NewsItem, value: string) => setEditing((prev) => prev ? { ...prev, [field]: value } : null);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-foreground">Manage News</h1>
        <button onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
          <Plus size={16} /> Add Article
        </button>
      </div>

      <div className="finance-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-4 py-3 font-semibold">Image</th>
                <th className="text-left px-4 py-3 font-semibold">Title</th>
                <th className="text-left px-4 py-3 font-semibold">Category</th>
                <th className="text-left px-4 py-3 font-semibold">Date</th>
                <th className="text-left px-4 py-3 font-semibold">Author</th>
                <th className="text-left px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {news.map((item) => (
                <tr key={item.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    {item.image ? (
                      <img 
                        src={item.image} 
                        alt={item.title}
                        className="w-12 h-12 object-cover rounded-lg"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.svg";
                        }}
                      />
                    ) : (
                      <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                        <ImageIcon size={16} className="text-muted-foreground" />
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium max-w-xs truncate">{item.title}</td>
                  <td className="px-4 py-3"><span className="badge-info">{item.category}</span></td>
                  <td className="px-4 py-3 text-muted-foreground">{item.date}</td>
                  <td className="px-4 py-3 text-muted-foreground">{item.author}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(item)} className="p-1.5 rounded hover:bg-muted"><Pencil size={15} /></button>
                      <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 size={15} /></button>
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
              <h2 className="text-lg font-display font-bold">{isNew ? "Add Article" : "Edit Article"}</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Title</label>
                <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.title} onChange={(e) => update("title", e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Summary</label>
                <textarea rows={2} className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.summary} onChange={(e) => update("summary", e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Content</label>
                <textarea rows={4} className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.content} onChange={(e) => update("content", e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Category</label>
                  <select className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.category} onChange={(e) => update("category", e.target.value)}>
                    {restrictedCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Date</label>
                  <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.date} onChange={(e) => update("date", e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Author</label>
                  <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.author} onChange={(e) => update("author", e.target.value)} />
                </div>
              </div>
              <div className="mt-4">
                <ImageUpload 
                  value={editing.image} 
                  onChange={(url) => update("image", url)}
                  placeholder="Upload news image or enter URL"
                />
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

export default AdminNews;
