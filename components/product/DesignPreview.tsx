import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Detail } from "./Story";

const chapters = [
  {
    id: "exterior",
    photo: "aerial",
    label: "Exterior",
    alt: "A high view of the titanium silver V1 at dusk",
  },
  {
    id: "interior",
    photo: "cockpit",
    label: "Interior",
    alt: "The leather steering wheel and instrument panel in sunset light",
  },
];

export default function DesignPreview() {
  return (
    <section
      className="paper pad design-preview"
      aria-labelledby="design-heading"
    >
      <h2 id="design-heading">Design &amp; engineering</h2>
      <div className="design-pair">
        {chapters.map(({ id, photo, label, alt }) => (
          <Link
            href={"/design#" + id}
            key={id}
            prefetch={false}
            aria-label={"Explore the V1 " + label.toLowerCase()}
          >
            <Detail id={photo} alt={alt} />
            <span>
              {label}
              <ArrowUpRight aria-hidden="true" size={22} strokeWidth={1.6} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
