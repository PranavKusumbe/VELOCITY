import Explorer from "../../components/engineering/Explorer";
import { Story, Detail } from "../../components/product/Story";
import Title from "../../components/motion/Title";
import Photo from "../../components/media/Photo";
import Action from "../../components/ui/Action";
export const metadata = { title: "Design & engineering" };
const engineering = [
  [
    "Aerodynamics",
    "Air passes through the channels behind the front wheels and along the flanks. At speed, the rear wing rises to help keep the tyres planted.",
    "part3",
  ],
  [
    "Electric powertrain",
    "An electric motor at each axle lets the V1 balance power between the front and rear wheels as grip changes.",
    "front",
  ],
  [
    "Chassis engineering",
    "A carbon fibre passenger cell gives the suspension a rigid mounting point. The result is a more direct connection between the steering wheel and the front tyres.",
    "part1",
  ],
  [
    "Battery technology",
    "The battery sits between the axles, low in the floor. Liquid cooling carries heat away from the cells during sustained acceleration.",
    "profile",
  ],
];
export default function Design() {
  return (
    <>
      <section className="opening">
        <Photo id="profile" alt="V1 side elevation" fit priority />
        <Title>Precision in every line.</Title>
        <Action href="#exterior">Inspect the V1</Action>
      </section>
      <div id="exterior">
        <Explorer />
      </div>
      <div className="paper pad engineeringList">
        {engineering.map(([title, copy, id], i) => (
          <section className="engineering" key={title}>
            <Detail id={id} alt={title} />
            <div>
              <small>Engineering / 0{i + 1}</small>
              <h2>{title}</h2>
              <p>{copy}</p>
            </div>
          </section>
        ))}
      </div>
      <div id="interior">
        <Story inside />
      </div>
      <div className="pad text-center">
        <Action href="/experience">Experience the V1</Action>
      </div>
    </>
  );
}
