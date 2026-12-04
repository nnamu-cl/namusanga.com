import About from "@/components/About";
import Clients from "@/components/Clients";
import ContactInfo from "@/components/ContactInfo";
import Portfolio from "@/components/Portfolio";
import PostItem from "@/components/PostItem";
import Resume from "@/components/Resume";
import Services from "@/components/Services";
import SiteLink from "@/components/SiteLink";
import { getPosts, getSettings } from "@/lib/ghost";
import { homeMetadata, websiteJsonLd } from "@/lib/seo";
import { blogData, workData } from "@/lib/siteData";
import { workCards } from "@/lib/work";

export const generateMetadata = homeMetadata;

export default function Home() {
  const s = getSettings();
  const latest = getPosts().slice(0, 2);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }} />

      {/* Hero */}
      <About />

      {/* Portfolio */}
      <Portfolio items={workCards(workData.homeLimit)} button={workData.button} />

      {/* Services */}
      <Services />

      {/* Clients */}
      <Clients />

      {/* Resume */}
      <Resume />

      {/* Latest writing */}
      <section className="pt-20">
        <div className="pb-6 text-center">
          <h2 className="font-medium text-5xl font-lora">{blogData.latestTitle}</h2>
        </div>
        {latest.map((post, i) => (
          <PostItem key={post.id} post={post} index={i} tz={s.timezone} />
        ))}
        <div className="text-center mt-4">
          <SiteLink className="inline-block px-7 py-3 border-dashed border border-black rounded-full font-lora font-medium mt-6 transition linear duration-100 hover:bg-black hover:text-white" href="/blog/">{blogData.latestButton}</SiteLink>
        </div>
      </section>

      {/* Contact Info */}
      <ContactInfo membersEnabled={s.members_enabled && s.allow_self_signup} />
    </>
  );
}
