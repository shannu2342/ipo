import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Clock, User } from "lucide-react";
import { useData } from "@/contexts/DataContext";

const NewsDetail = () => {
  const { id } = useParams();
  const { news } = useData();
  const item = news.find((n) => n.id === id);

  if (!item) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground">Article not found.</p>
        <Link to="/news" className="text-secondary hover:underline mt-4 inline-block">← Back to News</Link>
      </div>
    );
  }

  return (
    <div className="py-10 md:py-14">
      <div className="container mx-auto px-4 max-w-3xl">
        <Link to="/news" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"><ArrowLeft size={16} /> Back to News</Link>
        <span className="badge-info mb-4">{item.category}</span>
        
        {/* News Image */}
        {item.image && (
          <div className="mb-6">
            <img 
              src={item.image} 
              alt={item.title}
              className="w-full h-64 md:h-80 object-cover rounded-lg"
              onError={(e) => {
                console.log("News image failed to load:", item.image);
                e.currentTarget.src = "/placeholder.svg";
              }}
            />
          </div>
        )}
        
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-4 mt-2">{item.title}</h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-8">
          <span className="flex items-center gap-1"><User size={14} /> {item.author}</span>
          <span className="flex items-center gap-1"><Clock size={14} /> {item.date}</span>
        </div>
        <div className="prose prose-sm max-w-none text-foreground">
          <p className="text-base leading-relaxed">{item.summary}</p>
          {item.content && <div className="mt-4" dangerouslySetInnerHTML={{ __html: item.content }} />}
          {!item.content && <p className="mt-4 text-muted-foreground">Full article content will be managed by the admin panel.</p>}
        </div>
        <div className="mt-8 p-4 rounded-lg bg-muted/50 border border-border">
          <p className="text-xs text-muted-foreground"><strong>Disclaimer:</strong> News articles are for informational purposes only. We do not guarantee completeness or accuracy.</p>
        </div>
      </div>
    </div>
  );
};

export default NewsDetail;
