import { createFileRoute } from "@tanstack/react-router";
import Products from "@/reference/pages/Products";
import { acousticMaterials, getShopCategory } from "@/data/catalogue-navigation";
import shopCss from "../shop-all.css?url";

export const Route = createFileRoute("/collections/$family")({
  head: ({ params }) => {
    const category =
      params.family === acousticMaterials.family
        ? acousticMaterials
        : getShopCategory(params.family);
    const title = category?.label ?? params.family.replaceAll("-", " ");
    return {
      meta: [
        { title: `${title} | Timber Acoustics` },
        ...(category ? [{ name: "description", content: category.description }] : []),
      ],
      links: [{ rel: "stylesheet", href: shopCss }],
    };
  },
  component: Collection,
});

function Collection() {
  const { family } = Route.useParams();
  return <Products key={family} family={family} />;
}
