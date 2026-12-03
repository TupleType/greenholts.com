"use client";

import { Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { BlogCard } from "@/components/blog/blog-card";
import { TagFilter } from "@/components/blog/tag-filter";
import type { BlogData } from "@/data/blog";
import { formatDate } from "@/lib/utils";

const ALL = "All";

interface BlogIndexProps {
  posts: BlogData[];
  heading: ReactNode;
}

// The tag is read in the browser so /blog prerenders; the Suspense fallback is
// that prerendered HTML, listing every post.
export function BlogIndex(props: BlogIndexProps) {
  return (
    <Suspense fallback={<PostList {...props} selectedTag={ALL} />}>
      <TaggedPostList {...props} />
    </Suspense>
  );
}

function TaggedPostList(props: BlogIndexProps) {
  const selectedTag = useSearchParams().get("tag") || ALL;
  return <PostList {...props} selectedTag={selectedTag} />;
}

function PostList({
  posts,
  heading,
  selectedTag,
}: BlogIndexProps & { selectedTag: string }) {
  const tagCounts: Record<string, number> = { [ALL]: posts.length };
  for (const tag of posts.flatMap((post) => post.tags ?? [])) {
    tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
  }
  // Object.keys returns a fresh array, so an in-place sort is safe here.
  const tags = [
    ALL,
    ...Object.keys(tagCounts)
      .filter((tag) => tag !== ALL)
      .sort(),
  ];
  const shown =
    selectedTag === ALL
      ? posts
      : posts.filter((post) => post.tags?.includes(selectedTag));

  return (
    <main className="bg-background relative min-h-screen">
      <div className="border-border relative z-10 flex flex-col justify-start gap-6 border-b pb-14">
        <div className="mx-auto w-full max-w-2xl lg:max-w-4xl">{heading}</div>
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
