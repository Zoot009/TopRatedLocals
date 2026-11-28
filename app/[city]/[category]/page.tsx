import BusinessPage, { generateMetadata as businessMeta } from "@/app/biz/[slug]/page";
import { ListingView, listingMeta } from "@/components/listing-view";
import { getListing } from "@/lib/data";

// ~22,000 lists: none at build, each rendered on its first visit and cached (see app/layout.tsx).
export const generateStaticParams = () => [];

type Props = PageProps<"/[city]/[category]">;

// Not a list: maybe /<location>/<slug>, a business the admin panel gave a URL location (lib/data.ts businessPath).
// Business slugs end in a random suffix, so they never match a category. The business page 404s anything else.
const asBusiness = (params: Props["params"]) => ({
  params: params.then(({ city, category }) => ({ location: city, slug: category })),
  searchParams: Promise.resolve({}),
});

async function load(params: Props["params"]) {
  const { city, category } = await params;
  return getListing(city, category);
}

export async function generateMetadata({ params }: Props) {
  const listing = await load(params);
  return listing ? listingMeta(listing) : businessMeta(asBusiness(params));
}

export default async function CategoryPage({ params }: Props) {
  const listing = await load(params);
  return listing ? <ListingView listing={listing} /> : <BusinessPage {...asBusiness(params)} />;
}
