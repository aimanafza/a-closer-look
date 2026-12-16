import { DISCLAIMER } from "@/components/shell/Footer";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-[680px] px-5 pt-10">
      <p className="eyebrow mb-2">About</p>
      <h1 className="display-l mb-6">A closer look, one painting a day</h1>
      <div className="space-y-4 text-ink-2">
        <p>
          Each day brings one public-domain painting and a three-minute lesson: five details, a challenge to find one
          yourself, a short quiz, and lenses on the social, economic and technological forces behind the work.
        </p>
        <p>
          Every paragraph is drawn from published scholarship and checked by a person before it appears here. When you ask
          the AI a question, it answers only from the sources listed, and cites them.
        </p>
        <p>
          This app is itself a digital reproduction. In Walter Benjamin&apos;s sense, it changes how a painting is met: on a
          phone, in pieces, at any hour. That is worth noticing while you look.
        </p>
      </div>
      <p className="mt-10 border-t border-line pt-6 text-[13px] text-muted">{DISCLAIMER}</p>
    </article>
  );
}
