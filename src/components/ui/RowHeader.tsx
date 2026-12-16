import { ChevronLeft, ChevronRight } from "./icons";

type Props = {
  eyebrow: string;
  title: string;
  onPrev?: () => void;
  onNext?: () => void;
  controls?: boolean;
};

/** Eyebrow + serif title on the left, two square chevron buttons on the right (design.md section 5). */
export function RowHeader({ eyebrow, title, onPrev, onNext, controls = true }: Props) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <p className="eyebrow mb-2">{eyebrow}</p>
        <h2 className="display-l">{title}</h2>
      </div>
      {controls && (
        <div className="flex gap-2">
          <button type="button" className="square-icon-btn" onClick={onPrev} aria-label="Previous">
            <ChevronLeft />
          </button>
          <button type="button" className="square-icon-btn" onClick={onNext} aria-label="Next">
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
