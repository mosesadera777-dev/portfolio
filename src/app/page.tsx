import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Stack } from "@/components/Stack";
import { Work } from "@/components/Work";
import { Field } from "@/field/Field";

export default function Page() {
  return (
    <div id="top">
      <a className="skip" href="#work">
        Skip to the projects
      </a>
      <Header />
      <main>
        <div>
          <Field />
          <Hero />
          <Work />
        </div>
        <Stack />
        <About />
        <Contact />
      </main>
    </div>
  );
}
