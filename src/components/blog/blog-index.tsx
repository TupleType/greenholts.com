"use client";

import type { ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { BlogCard } from "@/components/blog/blog-card";
import { TagFilter } from "@/components/blog/tag-filter";
import type { BlogData } from "@/data/blog";

const ALL = "All";

// The ISO date is UTC midnight: format it in UTC so a visitor west of UTC
// doesn't see the day before, and the prerendered HTML matches hydration.
const formatDate = (isoDate: string): string =>
  new Date(isoDate).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

interface BlogIndexProps {
  posts: BlogData[];
  selectedTag?: string;
  children?: ReactNode;
}

/** The tag filter, under the page heading passed as children, and the posts carrying the selected tag. */
export function BlogIndex({
  posts,
  selectedTag = ALL,
  children,
}: BlogIndexProps) {
  const tagCounts: Record<string, number> = { [ALL]: posts.length };
  for (const tag of posts.flatMap((post) => post.tags ?? [])) {
    tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
  }
  const tags = [
    ALL,
    ...Object.keys(tagCounts)
      .filter((tag) => tag !== ALL)
      .toSorted(),
  ];
  const shown =
    selectedTag === ALL
      ? posts
      : posts.filter((post) => post.tags?.includes(selectedTag));

  return (
    <main className="bg-background relative min-h-screen">
      <div className="border-border relative z-10 flex flex-col justify-start gap-6 border-b pb-14">
        <div className="mx-auto w-full max-w-2xl lg:max-w-4xl">{children}</div>
        <div className="mx-auto w-full max-w-2xl lg:max-w-4xl">
          <TagFilter
            tags={tags}
            selectedTag={selectedTag}
            tagCounts={tagCounts}
          />
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl px-6 lg:max-w-4xl lg:px-0">
        <div
          className={`border-border relative grid grid-cols-1 overflow-hidden border-x md:grid-cols-2 lg:grid-cols-3 ${
            shown.length < 4 ? "border-b" : "border-b-0"
          }`}
        >
          {shown.map((post, index) => (
            <BlogCard
              key={post.link}
              url={post.link}
              title={post.title}
              description={post.summary}
              date={formatDate(post.publishedAt)}
              readTime={post.readTime}
              thumbnail={post.thumbnail}
              thumbnailWidth={post.thumbnailWidth}
              thumbnailHeight={post.thumbnailHeight}
              showRightBorder={shown.length < 3}
              priority={index === 0}
            />
          ))}
        </div>
      </div>
    </main>
  );
}

/** BlogIndex filtered by the `?tag=` in the URL. Reading it in the browser keeps /blog static. */
export function TaggedBlogIndex(props: Omit<BlogIndexProps, "selectedTag">) {
  const selectedTag = useSearchParams().get("tag") ?? ALL;
  return <BlogIndex {...props} selectedTag={selectedTag} />;
}
