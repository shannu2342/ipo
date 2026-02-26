import React, { useState } from 'react';
import { motion } from "framer-motion";
import { Plus, Search, X, Edit2, Trash2, TrendingUp, TrendingDown, Minus, Pencil } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import AdminGMPChart from "@/components/AdminGMPChart";
import { IPO_Legacy } from "@/types/models";

const emptyIpo: Omit<IPO_Legacy, "id"> = {
  company: "", issueSize: "", priceBand: "", openDate: "", closeDate: "", listingDate: "", allotmentDate: "",
  status: "upcoming", subscriptionStatus: "-", gmp: 0, yesterdayGmp: 0,
  estimatedListing: "", lotSize: 0, exchange: "NSE, BSE",
};

const AdminIPOs = () => {
  const { ipos, addIpo, updateIpo, deleteIpo } = useData();
  const [editing, setEditing] = useState<IPO_Legacy | null>(null);
  const [isNew, setIsNew] = useState(false);

  const openNew = () => {
    setEditing({ id: Date.now().toString(), ...emptyIpo });
    setIsNew(true);
  };

  const openEdit = (ipo: IPO_Legacy) => {
    setEditing({ ...ipo });
    setIsNew(false);
  };

  const handleSave = async () => {
    if (!editing) return;
    
    console.log("Saving IPO:", editing);
    console.log("Is new:", isNew);
    
    try {
      if (isNew) {
        console.log("Creating new IPO...");
        await addIpo(editing);
      } else {
        console.log("Updating existing IPO with ID:", editing.id);
        await updateIpo(editing.id, editing);
      }
      console.log("IPO saved successfully!");
      setEditing(null);
    } catch (error) {
      console.error("Error saving IPO:", error);
      alert("Error saving IPO: " + (error.message || "Unknown error"));
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this IPO?")) {
      try {
        await deleteIpo(id);
      } catch (error) {
        console.error("Error deleting IPO:", error);
        alert("Error deleting IPO. Please try again.");
      }
    }
  };

  const update = (field: keyof IPO, value: string | number) => {
    setEditing((prev) => prev ? { ...prev, [field]: value } : null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-foreground">Manage IPOs</h1>
        <button onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
          <Plus size={16} /> Add IPO
        </button>
      </div>

      <div className="finance-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-4 py-3 font-semibold">Company</th>
                <th className="text-left px-4 py-3 font-semibold">Status</th>
                <th className="text-left px-4 py-3 font-semibold">GMP</th>
                <th className="text-left px-4 py-3 font-semibold">Price Band</th>
                <th className="text-left px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {ipos.map((ipo) => (
                <React.Fragment key={ipo.id}>
                  <tr className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-medium">{ipo.company}</td>
                    <td className="px-4 py-3">
                      <span className={
                        ipo.status === "upcoming" ? "badge-info" :
                        ipo.status === "ongoing" ? "badge-success" :
                        ipo.status === "closing_today" ? "badge-warning" :
                        ipo.status === "allotment" ? "badge-secondary" :
                        ipo.status === "allotted" ? "badge-success" :
                        ipo.status === "listing_today" ? "badge-primary" :
                        ipo.status === "listed" ? "badge-success" :
                        "badge-warning"
                      }>
                        {ipo.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-success">+₹{ipo.gmp}</td>
                    <td className="px-4 py-3 text-muted-foreground">₹{ipo.priceBand}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(ipo)} className="p-1.5 rounded hover:bg-muted"><Pencil size={15} /></button>
                        <button onClick={() => handleDelete(ipo.id)} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                  <tr className="border-b border-border last:border-0 bg-muted/20">
                    <td colSpan={5} className="px-4 py-3">
                      <AdminGMPChart ipoId={ipo.id} />
                    </td>
                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && setEditing(null)}>
          <div className="bg-card rounded-xl border border-border p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-display font-bold">{isNew ? "Add IPO" : "Edit IPO"}</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground">Company Name</label>
                <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.company} onChange={(e) => update("company", e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Price Band</label>
                <div className="relative mt-1">
  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
    ₹
  </span>
  <input
    className="w-full pl-8 pr-3 py-2 rounded-lg border border-input bg-background text-sm"
    value={editing.priceBand}
    onChange={(e) => update("priceBand", e.target.value)}
    placeholder="100-110"
  />
</div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Issue Size</label>
                <div className="relative mt-1">
  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
    ₹
  </span>
  <input
    className="w-full pl-8 pr-3 py-2 rounded-lg border border-input bg-background text-sm"
    value={editing.issueSize}
    onChange={(e) => update("issueSize", e.target.value)}
    placeholder="500 cr"
  />
</div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Open Date</label>
                <input 
                  type="date" 
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" 
                  value={editing.openDate} 
                  onChange={(e) => update("openDate", e.target.value)} 
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Close Date</label>
                <input 
                  type="date" 
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" 
                  value={editing.closeDate} 
                  onChange={(e) => update("closeDate", e.target.value)} 
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Listing Date</label>
                <input 
                  type="date" 
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" 
                  value={editing.listingDate} 
                  onChange={(e) => update("listingDate", e.target.value)} 
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Allotment Date</label>
                <input 
                  type="date" 
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" 
                  value={editing.allotmentDate || ""} 
                  onChange={(e) => update("allotmentDate", e.target.value)} 
                  placeholder="YYYY-MM-DD"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Status</label>
                <select className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.status} onChange={(e) => update("status", e.target.value)}>
                  <option value="upcoming">Upcoming</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="closing_today">Closing Today</option>
                  <option value="allotment">Allotment</option>
                  <option value="allotted">Allotted</option>
                  <option value="listing_today">Listing Today</option>
                  <option value="listed">Listed</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Today's GMP</label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
                    ₹
                  </span>
                  <input
                    type="number"
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-input bg-background text-sm"
                    value={editing.gmp}
                    onChange={(e) => update("gmp", Number(e.target.value))}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Yesterday's GMP</label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
                    ₹
                  </span>
                  <input
                    type="number"
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-input bg-background text-sm"
                    value={editing.yesterdayGmp}
                    onChange={(e) => update("yesterdayGmp", Number(e.target.value))}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Est. Listing Price</label>
                <div className="relative mt-1">
  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
    ₹
  </span>
  <input
    className="w-full pl-8 pr-3 py-2 rounded-lg border border-input bg-background text-sm"
    value={editing.estimatedListing}
    onChange={(e) => update("estimatedListing", e.target.value)}
    placeholder="120"
  />
</div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Lot Size</label>
                <input type="number" className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.lotSize} onChange={(e) => update("lotSize", Number(e.target.value))} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Subscription</label>
                <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.subscriptionStatus} onChange={(e) => update("subscriptionStatus", e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Exchange</label>
                <input className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" value={editing.exchange} onChange={(e) => update("exchange", e.target.value)} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button 
                onClick={handleSave} 
                className="flex-1 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors"
                type="button"
              >
                Save
              </button>
              <button 
                onClick={() => setEditing(null)} 
                className="flex-1 py-2.5 rounded-lg bg-muted text-foreground font-semibold text-sm hover:bg-muted/80 transition-colors"
                type="button"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminIPOs;
