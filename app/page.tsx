import { NewsletterForm } from "../src/components/NewsletterForm";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black max-w-2xl mx-auto p-6">

      <h1 className="text-3xl font-bold mb-6 text-zinc-800 dark:text-zinc-100">
        Newsletter de Curadoria
      </h1>

      <p className="text-zinc-600 dark:text-zinc-300 mb-8 text-center max-w-xl">
        {/* O usuário cola de 5 a 10 links e recebe um rascunho de newsletter de curadoria,
        no estilo TLDR, que ele copia e cola no Substack ou no Beehiiv. */}
        Cole de 5 a 10 links de artigos abaixo e receba um rascunho de newsletter
        gerado por IA no estilo TLDR. O rascunho inclui resumos dos artigos e pode
        ser copiado para o Substack ou Beehiiv.
      </p>

      <NewsletterForm />
      {/* • Cada item inclui o link + um resumo de 4 a 5 frases
          • O primeiro parágrafo dá o fato principal; o restante é um resumo fiel */}
      
    </div>
  );
}