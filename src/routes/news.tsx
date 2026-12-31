import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Calendar, Newspaper, Search, X } from "lucide-react";

import labTechnologistImg from "@/assets/laksetha-lab-technologist.jpg";
import { Footer, FloatingWhatsApp } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { fallbackNewsPosts, type NewsItem } from "@/data/clinicData";
import { fetchNewsPosts } from "@/lib/backendApi";
import { useLanguage } from "@/lib/i18n";
import { MediaPlayer, MediaThumbnail } from "@/components/site/MediaCard";

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "News & Updates | Laksetha Diagnostic Service" },
      {
        name: "description",
        content:
          "Latest company announcements, medical camps, health awareness articles, and gallery updates from Laksetha Diagnostic Service.",
      },
    ],
  }),
  component: NewsPage,
});

function NewsPage() {
  const { t } = useLanguage();
  const [posts, setPosts] = useState<NewsItem[]>(fallbackNewsPosts);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [activePost, setActivePost] = useState<NewsItem | null>(null);

  useEffect(() => {
    let active = true;
    fetchNewsPosts()
      .then((data) => {
        if (!active || data.length === 0) return;
        const published = data
          .filter((p) => p.is_published)
          .map((p) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            summary: p.summary,
            content: p.content,
            imageUrl: p.image_url,
            mediaType: p.media_type || "image",
            videoUrl: p.video_url,
            isFeaturedPhoto: p.is_featured_photo,
            createdAt: p.created_at,
          }));
        if (published.length > 0) setPosts(published);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const categories = ["All", ...Array.from(new Set(posts.map((p) => p.category)))];

  const filtered = posts.filter((post) => {
    const matchesCat = selectedCategory === "All" || post.category === selectedCategory;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.summary.toLowerCase().includes(q) ||
      (post.content || "").toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
            <Newspaper className="size-3.5" />
            {t("news.badge")}
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t("news.title")}
          </h1>
          <p className="mt-2 text-base text-muted-foreground">{t("news.subtitle")}</p>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat === "All" ? t("news.all") : cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder={t("news.searchPlaceholder")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 w-full rounded-xl border border-border bg-card pr-3 pl-9 text-sm"
            />
          </div>
        </div>

        {/* Posts Grid (Post titles & summaries stay in English as entered) */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <article
              key={post.id}
              onClick={() => setActivePost(post)}
              className="group cursor-pointer overflow-hidden rounded-3xl border border-border bg-card shadow-xs transition-all hover:-translate-y-1 hover:shadow-card"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-secondary">
                <MediaThumbnail
                  imageUrl={post.imageUrl || labTechnologistImg}
                  videoUrl={post.videoUrl}
                  mediaType={post.mediaType}
                  title={post.title}
                  className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="size-3.5" />
                    {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-foreground group-hover:text-primary">
                  {post.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {post.summary}
                </p>
                <span className="mt-4 inline-block text-xs font-semibold text-primary">
                  {t("news.readMore")}
                </span>
              </div>
            </article>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="mt-12 rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
            {t("news.empty")}
          </div>
        )}
      </main>

      {activePost && (
        <div
          onClick={() => setActivePost(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">
                  {activePost.category}
                </span>
                <h2 className="mt-2 text-2xl font-bold text-foreground">{activePost.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                className="rounded-xl border border-border p-2 hover:bg-secondary"
              >
                <X className="size-4" />
              </button>
            </div>

            {activePost.mediaType === "video" && activePost.videoUrl ? (
              <div className="mt-4">
                <MediaPlayer
                  imageUrl={activePost.imageUrl}
                  videoUrl={activePost.videoUrl}
                  title={activePost.title}
                />
              </div>
            ) : activePost.imageUrl ? (
              <img
                src={activePost.imageUrl}
                alt={activePost.title}
                className="mt-4 max-h-80 w-full rounded-2xl object-cover"
              />
            ) : null}

            <p className="mt-4 text-base font-medium text-foreground">{activePost.summary}</p>
            {activePost.content && (
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {activePost.content}
              </p>
            )}
          </div>
        </div>
      )}

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}