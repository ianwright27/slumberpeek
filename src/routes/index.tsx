import { createFileRoute } from "@tanstack/react-router";
import DreamVisualizer from "@/components/DreamVisualizer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SlumberPeek — Visualize your dreams" },
      { name: "description", content: "Describe a dream by typing or speaking and SlumberPeek turns it into a dreamy AI-generated image, saved to your personal journal." },
      { property: "og:title", content: "SlumberPeek — Visualize your dreams" },
      { property: "og:description", content: "Turn last night's dream into a picture with a calm, dreamy AI visualizer." },
    ],
  }),
  component: Index,
  ssr: false,
});

function Index() {
  return <DreamVisualizer />;
}
