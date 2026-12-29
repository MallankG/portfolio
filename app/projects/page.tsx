import type { Metadata } from "next";
import Header from "@/components/header";
import ProjectList from "@/components/project-list";

export const metadata: Metadata = { title: "Projects | Mallank Gogri", description: "How each project works, and what it measured." };

export default function Projects() {
  return (
    <>
      <Header />
      <main className="projects">
        <div data-floor>
          <div data-card>
            <h1 data-job>How each project works</h1>
            <p className="lede" data-job>Everything from the last six months, including what is still being built.</p>
          </div>
        </div>
        <ProjectList />
      </main>
    </>
  );
}
