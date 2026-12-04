import PostItem, { PageTitle } from "@/components/PostItem";
import { getPosts, getSettings } from "@/lib/ghost";
import { listingMetadata } from "@/lib/seo";
import { blogData } from "@/lib/siteData";

export const metadata = listingMetadata(blogData.title, "/blog/", blogData.intro);

// The template's blog page: every published post, newest first (no pagination; the template
// lists all posts on one page, and Ghost's sitemap never listed /blog/page/N/).
export default function BlogPage() {
  const tz = getSettings().timezone;
  return (
    <>
      <PageTitle title={blogData.title} intro={blogData.intro} />
      <div className="post-feed">
        {getPosts().map((post, i) => (
          <PostItem key={post.id} post={post} index={i} tz={tz} />
        ))}
      </div>
    </>
  );
}
