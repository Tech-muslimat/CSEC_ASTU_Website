import Hero from "@/components/Hero";
import Divisions from "@/components/Divisions";
import Alumni from "@/components/Alumni";
import Navigation from "@/components/Navigation";
import Timeline from "@/components/Timeline";
import Showcase from "@/components/Showcase";

export default function Home() {
  return (
    <main>
      <Navigation />
      <Hero />
      <Divisions />
      <Alumni />
      <Timeline />
      <Showcase />
    </main>
  );
}
