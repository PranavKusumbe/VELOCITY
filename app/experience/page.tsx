import Film from "../../components/media/Film";
import { Drive, Cabin } from "../../components/experience/Drive";
import Title from "../../components/motion/Title";
import Action from "../../components/ui/Action";
export const metadata = { title: "Experience" };
export default function Experience() {
  return (
    <>
      <section className="opening cinema">
        <Film name="road" />
        <Title>Power, with purpose.</Title>
        <Action href="#modes">Try driving modes</Action>
      </section>
      <Drive />
      <Cabin />
      <section className="end cinema">
        <Film name="dusk" />
        <h2>Experience the extraordinary.</h2>
        <Action href="/configure">Configure yours</Action>
      </section>
    </>
  );
}
