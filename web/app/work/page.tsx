import Portfolio from "@/components/Portfolio";
import { PageTitle } from "@/components/PostItem";
import { listingMetadata } from "@/lib/seo";
import { workData } from "@/lib/siteData";
import { workCards } from "@/lib/work";

export const metadata = listingMetadata(workData.title, "/work/", workData.intro);

// The template's portfolio page (title + grid). No category filter: with three projects the
// template's MixItUp filter row would only repeat the cards' own labels.
export default function WorkPage() {
  return (
    <>
      <PageTitle title={workData.title} intro={workData.intro} />
      <Portfolio items={workCards()} />
    </>
  );
}
