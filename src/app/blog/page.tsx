import { Suspense } from "react";
import { BlogIndex, TaggedBlogIndex } from "@/components/blog/blog-index";
import { BLOG_POSTS, BLOG_CONFIG } from "@/data/blog";
import { DATA } from "@/data/resume";
import { Metadata } from "next";

const metadataKeywords = [
  "cyber security",
  "security research",
  "GitHub Actions",
  "CI/CD security",
  "supply chain attacks",
  "software supply chain",
  "open source security",
  "DevSecOps",
  "malware analysis",
  "incident response",
  "vulnerability research",
  "security best practices",
  "threat intelligence",
];

export const metadata: Metadata = {
  title: `${DATA.name} - ${BLOG_CONFIG.pageTitle}`,
  description: BLOG_CONFIG.pageDescription,
  keywords: metadataKeywords,
  authors: [
    {
      name: DATA.name,
      url: DATA.url,
    },
  ],
  creator: "MagicUI",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: DATA.url,
    title: `${DATA.name} - ${BLOG_CONFIG.pageTitle}`,
    description: BLOG_CONFIG.pageDescription,
    siteName: DATA.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${DATA.name} - ${BLOG_CONFIG.pageTitle}`,
    description: BLOG_CONFIG.pageDescription,
    creator: DATA.contact.social.X.url.split("/")[3],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const posts = BLOG_POSTS.toSorted(
  (a, b) =>
    new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
);

const heading = (
  <div className="flex flex-col gap-2">
    {/* The last word has accent color */}
    <h1 className="text-4xl font-semibold tracking-tighter md:text-5xl">
      {BLOG_CONFIG.pageTitle.split(" ").map((word, index, arr) => (
        <span
          key={index}
          className={index === arr.length - 1 ? "text-blue-accent" : ""}
        >
          {word}
          {index < arr.length - 1 ? " " : ""}
        </span>
      ))}
    </h1>
    <p className="text-muted-foreground md:text-lg lg:text-xl">
      {BLOG_CONFIG.pageDescription}
    </p>
  </div>
);

// The tag is read in the browser so /blog prerenders; the fallback is the
// prerendered HTML, listing every post.
export default function BlogPage() {
  return (
    <Suspense fallback={<BlogIndex posts={posts}>{heading}</BlogIndex>}>
      <TaggedBlogIndex posts={posts}>{heading}</TaggedBlogIndex>
    </Suspense>
  );
}
