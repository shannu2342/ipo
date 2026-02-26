import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Search, Filter, Video, Image as ImageIcon } from 'lucide-react';
import { useData } from '@/contexts/DataContext';
import YouTubeEmbed from '@/components/YouTubeEmbed';

const Learning = () => {
  const { learning } = useData();
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = learning.filter(item =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.instructor?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      
      {/* Header */}
      <div className="hero-gradient text-primary-foreground py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-8 h-8" />
            <div>
              <h1 className="font-display font-bold text-2xl md:text-3xl">
                Learning Resources
              </h1>
              <p className="text-primary-foreground/80 max-w-lg">
                Master new skills with our comprehensive learning resources.
                Access expert-led courses, tutorials, and guides.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">

        {/* Search */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="section-title">All Learning Resources</h2>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search learning resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Category Buttons (UI Only) */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {['All', 'Finance', 'Technology', 'Business', 'Marketing'].map(cat => (
              <button
                key={cat}
                className="px-3 py-1 rounded-md bg-muted text-muted-foreground text-sm hover:bg-muted/80"
              >
                <Filter size={14} className="inline mr-1" />
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Learning Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-xl font-semibold mb-2">
                No Learning Resources Found
              </h3>
              <p className="text-muted-foreground">
                Try adjusting your search.
              </p>
            </div>
          ) : (
            filtered.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                viewport={{ once: true }}
              >
                <div className="finance-card p-6">

                  {/* Title */}
                  <h3 className="font-display font-semibold text-xl text-foreground mb-2">
                    {item.title}
                  </h3>

                  {/* Difficulty + Icons */}
                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        item.difficultyLevel === 'beginner'
                          ? 'bg-green-100 text-green-800'
                          : item.difficultyLevel === 'intermediate'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {item.difficultyLevel}
                    </span>

                    {item.imageUrl && (
                      <ImageIcon size={16} className="text-blue-500" />
                    )}
                    {item.videoUrl && (
                      <Video size={16} className="text-red-500" />
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Instructor + Duration */}
                  <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
                    <span>{item.instructor}</span>
                    <span>•</span>
                    <span>{item.duration}</span>
                  </div>

                  {/* Media Section */}
                  {(item.imageUrl || item.videoUrl) && (
                    <div className="mb-4 grid grid-cols-1 gap-4">
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-48 object-cover rounded-lg border border-border"
                          onError={(e) =>
                            (e.currentTarget.src = "/placeholder.svg")
                          }
                        />
                      )}

                      {item.videoUrl && (
                        <YouTubeEmbed
                          url={item.videoUrl}
                          title={item.title}
                        />
                      )}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div className="text-sm text-muted-foreground">
                      <span>Category: {item.category}</span>
                      <span> • Status: {item.status}</span>
                    </div>

                    {item.resourceUrl && (
                      <a
                        href={item.resourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-4 py-2 rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity"
                      >
                        Start Learning
                      </a>
                    )}
                  </div>

                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Learning;
