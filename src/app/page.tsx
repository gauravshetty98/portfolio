import { SharedHero } from "@/components/SharedHero";
import { About } from "@/components/About";
import { ExperienceTimeline } from "@/components/ExperienceTimeline";
import { ProjectGrid } from "@/components/ProjectGrid";
import { Publications } from "@/components/Publications";
import { Skills } from "@/components/Skills";
import { Education } from "@/components/Education";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { ChatBar } from "@/components/ChatBar";

export default function Home() {
  return (
    <>
      <SharedHero />
      <About />
      <ExperienceTimeline />
      <Education />
      <ProjectGrid />
      <Publications />
      <Skills />
      <Contact />
      <Footer />
      {/* room so the docked ask bar never covers the end of the footer */}
      <div className="h-24" />
      <ChatBar />
    </>
  );
}
