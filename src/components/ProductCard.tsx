import Link from "next/link";
import Image from "next/image";
import WishlistHeart from "./WishlistHeart";

type ProductCardProps = {
  id: number;
  name: string;
  price: number | string;
  mrp: number | string;
  imageUrl: string | null;
  wishlisted?: boolean;
  loggedIn?: boolean;
};

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function ProductCard({
  id,
  name,
  price,
  mrp,
  imageUrl,
  wishlisted = false,
  loggedIn = true,
}: ProductCardProps) {
  const priceNum = Number(price);
  const mrpNum = Number(mrp);
  const hasDiscount = mrpNum > priceNum;

  return (
    <Link href={`/product/${id}`} className="group block">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-mist-200">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            className="object-cover object-top transition duration-[600ms] group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-ink-muted">No image</div>
        )}
        <WishlistHeart
          productId={id}
          initialWishlisted={wishlisted}
          loggedIn={loggedIn}
          className="absolute right-2.5 top-2.5"
        />
      </div>
      <p className="mt-3.5 truncate text-sm font-medium text-foreground">{name}</p>
      <p className="my-1 text-sm">
        <span className="font-semibold text-foreground">{inr(priceNum)}</span>
        {hasDiscount && <span className="ml-2 text-ink-muted line-through">{inr(mrpNum)}</span>}
      </p>
      <span className="mt-3 block w-full rounded-full border border-foreground py-[11px] text-center text-[10px] font-medium uppercase tracking-[0.14em] text-foreground transition group-hover:bg-foreground group-hover:text-white sm:text-[11px] sm:tracking-[0.18em]">
        View Details
      </span>
    </Link>
  );
}
