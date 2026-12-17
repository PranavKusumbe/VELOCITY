import Hero from "../components/product/Hero";
import { Story, Stats, Detail } from "../components/product/Story";
import Photo from "../components/media/Photo";
import Action from "../components/ui/Action";
export default function Page() {
  return (
    <>
      <Hero />
      <section className="paper pad intro" id="explore">
        <h2>
          Electric by nature.
          <br />
          Precise by design.
        </h2>
        <p>
          The V1 pairs instant electric torque with a low centre of gravity.
          From the first touch of the accelerator to the last turn on a mountain
          pass, the aim is simple. Give the driver control.
        </p>
      </section>
      <Story />
      <Stats />
      <section className="paper pair pad">
        <Detail id="part0" alt="LED light blade" />
        <div>
          <Detail id="part2" alt="Carbon fibre air channel" />
          <Action href="/design">Design &amp; engineering</Action>
        </div>
      </section>
      <section className="end">
        <Photo id="rear" alt="V1 rear wing" fit />
        <h2>Every detail has a purpose.</h2>
        <Action href="/design">Explore design</Action>
      </section>
    </>
  );
}
