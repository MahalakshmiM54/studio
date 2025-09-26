import OmniscientAIContainer from "@/components/omniscient/omniscient-ai-container";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-4xl h-[85vh] flex flex-col">
        <header className="text-center mb-4">
          <h1 className="text-4xl font-headline font-bold text-primary">Omniscient AI</h1>
          <p className="text-muted-foreground">Your personal general knowledge "Oracle"</p>
        </header>
        <OmniscientAIContainer />
      </div>
    </main>
  );
}
