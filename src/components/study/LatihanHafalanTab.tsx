import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, CheckCircle2, HelpCircle, RotateCw, X } from 'lucide-react';
import type { FlashcardItem, QuizQuestion } from '../../types/study';
import { MathRenderer, RichMathText } from '../MathRenderer';

interface LatihanHafalanTabProps {
  flashcards: FlashcardItem[];
  quiz: QuizQuestion[];
  masteredCardIds: string[];
  onMarkCardStatus: (cardId: string, mastered: boolean) => void;
  onQuizProgress: (correctCount: number, total: number) => void;
}

const FLIP_TRANSITION = {
  duration: 0.55,
  ease: [0.16, 1, 0.3, 1] as const,
};

export const LatihanHafalanTab: React.FC<LatihanHafalanTabProps> = ({
  flashcards,
  quiz,
  masteredCardIds,
  onMarkCardStatus,
  onQuizProgress,
}) => {
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const safeIndex = flashcards.length > 0 ? Math.min(cardIndex, flashcards.length - 1) : 0;
  const currentCard = flashcards[safeIndex];
  const masteredInDeck = flashcards.filter((card) =>
    masteredCardIds.includes(card.id)
  ).length;
  const deckPercent =
    flashcards.length > 0 ? Math.round((masteredInDeck / flashcards.length) * 100) : 0;

  const answeredCount = quiz.filter((q) => selectedAnswers[q.id] !== undefined).length;
  const correctCount = quiz.reduce(
    (acc, q) => (selectedAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const handleCardDecision = (mastered: boolean) => {
    if (!currentCard) return;
    onMarkCardStatus(currentCard.id, mastered);
    setFlipped(false);
    setCardIndex((prev) => (flashcards.length > 0 ? (prev + 1) % flashcards.length : 0));
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    const next = { ...selectedAnswers, [questionId]: optionIdx };
    setSelectedAnswers(next);
    const nextCorrect = quiz.reduce(
      (acc, q) => (next[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
    onQuizProgress(nextCorrect, quiz.length);
  };

  return (
    <div className="space-y-8">
      {/* Flashcard deck */}
      {currentCard && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-ink">Kartu Hafalan Aktif</h3>
              <p className="text-xs text-muted">
                Klik kartu untuk membalik dan menguji ingatan konsep.
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs font-semibold tabular-nums text-accent-emphasis">
                Kartu {safeIndex + 1}/{flashcards.length}
              </span>
              <p className="font-mono text-[10.5px] tabular-nums text-faint">
                {masteredInDeck}/{flashcards.length} dikuasai
              </p>
            </div>
          </div>

          <div
            className="h-1 w-full overflow-hidden rounded-full bg-inset"
            role="progressbar"
            aria-valuenow={deckPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Penguasaan kartu hafalan topik ini"
          >
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-500"
              style={{ width: `${deckPercent}%` }}
            />
          </div>

          <div className="perspective-1200">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label={
                flipped ? 'Balik ke pertanyaan kartu' : 'Balik untuk melihat jawaban kartu'
              }
              className="group relative h-56 w-full text-left focus:outline-none"
            >
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={FLIP_TRANSITION}
                className="preserve-3d relative h-full w-full"
              >
                {/* Front */}
                <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-hairline bg-surface p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted">Pertanyaan</span>
                    <span className="inline-flex items-center gap-1 text-xs text-accent-emphasis">
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" /> Balik Kartu
                    </span>
                  </div>
                  <div className="space-y-2 text-center">
                    <p className="text-base font-bold text-ink">
                      <RichMathText text={currentCard.front} />
                    </p>
                    {currentCard.frontLatex && (
                      <MathRenderer latex={currentCard.frontLatex} displayMode />
                    )}
                  </div>
                  <p className="text-center text-xs text-muted">
                    {currentCard.hint ? (
                      <>
                        Petunjuk: <RichMathText text={currentCard.hint} />
                      </>
                    ) : (
                      'Klik kartu untuk melihat jawaban'
                    )}
                  </p>
                </div>

                {/* Back */}
                <div
                  style={{ transform: 'rotateY(180deg)' }}
                  className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-accent/40 bg-accent-soft p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-accent-emphasis">
                      Jawaban & Inti Konsep
                    </span>
                    <span className="text-xs text-muted">
                      {masteredCardIds.includes(currentCard.id)
                        ? 'Sudah Dikuasai'
                        : 'Sedang Dipelajari'}
                    </span>
                  </div>
                  <div className="space-y-2 text-center">
                    <p className="text-base font-semibold text-ink">
                      <RichMathText text={currentCard.back} />
                    </p>
                    {currentCard.backLatex && (
                      <MathRenderer latex={currentCard.backLatex} displayMode />
                    )}
                  </div>
                  <p className="text-center text-xs text-muted">
                    Nilai penguasaanmu di bawah untuk memperbarui progres sesi.
                  </p>
                </div>
              </motion.div>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleCardDecision(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gold/40 bg-gold-tint px-4 py-2.5 text-sm font-semibold text-gold transition-colors hover:border-gold"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>Masih Ragu</span>
            </button>
            <button
              type="button"
              onClick={() => handleCardDecision(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-solid px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-solid-hover"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Sudah Paham</span>
            </button>
          </div>
        </section>
      )}

      {/* Quiz */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h3 className="text-sm font-bold text-ink">Kuis Cek Pemahaman ({quiz.length} Soal)</h3>
          <span className="font-mono text-xs tabular-nums text-muted">
            Skor {correctCount}/{quiz.length} · {answeredCount} dijawab
          </span>
        </div>

        {quiz.length === 0 ? (
          <div className="rounded-xl border border-dashed border-hairline bg-subtle p-6 text-center text-sm text-muted">
            Belum ada soal kuis untuk topik ini.
          </div>
        ) : (
          <div className="space-y-4">
            {quiz.map((q, qIdx) => {
              const picked = selectedAnswers[q.id];
              const answered = picked !== undefined;
              const isCorrect = picked === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="space-y-3 rounded-xl border border-hairline bg-surface p-4"
                >
                  <p className="text-sm font-semibold text-ink">
                    {qIdx + 1}. <RichMathText text={q.question} />
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => {
                      const isPicked = picked === oIdx;
                      const isRightOpt = q.correctIndex === oIdx;
                      let cls =
                        'border-hairline bg-subtle text-ink hover:border-accent';
                      if (answered) {
                        if (isRightOpt) {
                          cls =
                            'border-accent bg-accent-soft font-semibold text-accent-emphasis';
                        } else if (isPicked) {
                          cls = 'border-danger/40 bg-danger-tint text-danger';
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => handleSelectOption(q.id, oIdx)}
                          aria-pressed={isPicked}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${cls}`}
                        >
                          <span>
                            <RichMathText text={opt} />
                          </span>
                          {answered && isRightOpt && (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          {answered && isPicked && !isRightOpt && (
                            <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <div
                      className={`rounded-lg px-3 py-2 text-xs leading-relaxed ${
                        isCorrect
                          ? 'bg-accent-soft text-accent-emphasis'
                          : 'bg-gold-tint text-gold'
                      }`}
                    >
                      <span className="font-semibold">
                        {isCorrect ? 'Tepat! ' : 'Belum tepat. '}
                      </span>
                      <RichMathText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
