import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BlogIndex } from "@/components/blog/blog-index";
import type { BlogData } from "@/data/blog";
import React from "react";

let search = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/blog",
  useSearchParams: () => new URLSearchParams(search),
}));

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

// Drawer uses motion animations that don't work in jsdom
vi.mock("@/components/ui/drawer", () => {
  const Pass = ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  );
  return {
    Drawer: Pass,
    DrawerTrigger: Pass,
    DrawerContent: Pass,
    DrawerHeader: Pass,
    DrawerBody: Pass,
  };
});

const post = (
  title: string,
  publishedAt: string,
  tags: string[],
): BlogData => ({
  title,
  summary: `${title} summary`,
  publishedAt,
  tags,
  readTime: "5 min read",
  thumbnail: "/thumb.png",
  thumbnailWidth: 100,
  thumbnailHeight: 100,
  link: `https://example.com/${title}`,
});

const posts = [
  post("Worm", "2025-03-20", ["Malware", "GitHub Actions"]),
  post("Goat", "2023-07-13", ["CI/CD"]),
];

const originalTz = process.env.TZ;

beforeEach(() => {
  search = "";
});

afterEach(() => {
  process.env.TZ = originalTz;
});

describe("BlogIndex", () => {
  it("shows every post when no tag is in the URL", () => {
    render(<BlogIndex posts={posts} heading="Blog" />);
    expect(screen.getByText("Worm")).toBeInTheDocument();
    expect(screen.getByText("Goat")).toBeInTheDocument();
  });

  it("shows only the posts with the tag in the URL", () => {
    search = "tag=Malware";
    render(<BlogIndex posts={posts} heading="Blog" />);
    expect(screen.getByText("Worm")).toBeInTheDocument();
    expect(screen.queryByText("Goat")).not.toBeInTheDocument();
  });

  it("shows every post when the tag in the URL is empty", () => {
    search = "tag=";
    render(<BlogIndex posts={posts} heading="Blog" />);
    expect(screen.getByText("Worm")).toBeInTheDocument();
    expect(screen.getByText("Goat")).toBeInTheDocument();
  });

  it("shows the publish date as written, whatever the visitor's timezone", () => {
    process.env.TZ = "America/Los_Angeles";
    render(<BlogIndex posts={posts} heading="Blog" />);
    expect(screen.getByText("March 20, 2025")).toBeInTheDocument();
  });
});
