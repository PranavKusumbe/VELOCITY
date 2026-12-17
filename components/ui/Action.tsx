import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export default function Action({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link prefetch={false} className="pill" href={href}>
      {children}
      <ArrowUpRight size={17} />
    </Link>
  );
}
