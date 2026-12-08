import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, HelpCircle, RotateCw } from 'lucide-react';
import type { FlashcardItem, QuizQuestion } from '../../types/study';
import { MathRenderer } from '../MathRenderer';

interface LatihanHafalanTabProps {
  flashcards: FlashcardItem[];
  quiz: QuizQuestion[];
  masteredCardIds: string[];
  onMarkCardStatus: (cardId: string, mastered: boolean) => void;
  onQuizProgress: (correctCount: number, total: number) => void;
}

const FLIP_TRANSITION = {
  duration: 1.1,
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

  const handleCardDecision = (mastered: boolean) => {
    if (!currentCard) return;
    onMarkCardStatus(currentCard.id, mastered);
    setFlipped(false);
    setCardIndex((prev) => (flashcards.length > 0 ? (prev + 1) % flashcards.length : 0));
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    const next = { ...selectedAnswers, [questionId]: optionIdx };
    setSelectedAnswers(next);
    const correctCount = quiz.reduce(
      (acc, q) => (next[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
    onQuizProgress(correctCount, quiz.length);
  };

  return (
    <div className="space-y-8">
      {/* 3D Flip Flashcard Section */}
      {currentCard && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Kartu Hafalan Aktif (3D Flip)
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Klik kartu untuk membalik dan menguji ingatan konsep.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#0F6B4E] dark:text-[#6EE7B7] tabular-nums">
              Kartu {safeIndex + 1}/{flashcards.length}
            </span>
          </div>

          <div className="perspective-1200">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label={flipped ? 'Balik ke pertanyaan kartu' : 'Balik untuk melihat jawaban kartu'}
              className="relative w-full h-56 text-left focus:outline-none group"
            >
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={FLIP_TRANSITION}
                className="relative w-full h-full preserve-3d"
              >
                {/* Front Face */}
                <div className="absolute inset-0 backface-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                      Pertanyaan
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#0F6B4E] dark:text-[#6EE7B7]">
                      <RotateCw className="w-3.5 h-3.5" /> Balik Kartu
                    </span>
                  </div>
                  <div className="space-y-2 text-center">
                    <p className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      {currentCard.front}
                    </p>
                    {currentCard.frontLatex && (
                      <MathRenderer latex={currentCard.frontLatex} displayMode />
                    )}
                  </div>
                  <p className="text-xs text-center text-[#475569] dark:text-[#94A3B8]">
                    {currentCard.hint ? `Petunjuk: ${currentCard.hint}` : 'Klik kartu untuk melihat jawaban'}
                  </p>
                </div>

                {/* Back Face */}
                <div
                  style={{ transform: 'rotateY(180deg)' }}
                  className="absolute inset-0 backface-hidden rounded-2xl border border-[#0F6B4E]/45 bg-[#0F6B4E]/5 dark:bg-[#10B981]/12 p-6 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#0F6B4E] dark:text-[#6EE7B7]">
                      Jawaban & Inti Konsep
                    </span>
                    <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
                      {masteredCardIds.includes(currentCard.id) ? 'Sudah Dikuasai' : 'Sedang Dipelajari'}
                    </span>
                  </div>
                  <div className="space-y-2 text-center">
                    <p className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      {currentCard.back}
                    </p>
                    {currentCard.backLatex && (
                      <MathRenderer latex={currentCard.backLatex} displayMode />
                    )}
                  </div>
                  <p className="text-xs text-center text-[#475569] dark:text-[#94A3B8]">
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
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C6922C]/40 bg-[#FEF9EC] dark:bg-[#C6922C]/15 px-4 py-2.5 text-sm font-semibold text-[#9A6E18] dark:text-[#E3B341] hover:border-[#C6922C] transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Masih Ragu</span>
            </button>
            <button
              type="button"
              onClick={() => handleCardDecision(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F6B4E] hover:bg-[#0B533C] px-4 py-2.5 text-sm font-semibold text-white transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>Sudah Paham</span>
            </button>
          </div>
        </section>
      )}

      {/* Interactive Checkpoint Quiz */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
          Kuis Cek Pemahaman ({quiz.length} Soal)
        </h3>
        <div className="space-y-4">
          {quiz.map((q, qIdx) => {
            const picked = selectedAnswers[q.id];
            const answered = picked !== undefined;
            const isCorrect = picked === q.correctIndex;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] p-4 space-y-3"
              >
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => {
                    const isPicked = picked === oIdx;
                    const isRightOpt = q.correctIndex === oIdx;
                    let cls =
                      'border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#0F6B4E]';
                    if (answered) {
                      if (isRightOpt) {
                        cls =
                          'border-[#0F6B4E] bg-[#0F6B4E]/10 dark:bg-[#10B981]/15 text-[#0F6B4E] dark:text-[#6EE7B7] font-semibold';
                      } else if (isPicked) {
                        cls =
                          'border-red-400 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300';
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handleSelectOption(q.id, oIdx)}
                        className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <div
                    className={`rounded-lg px-3 py-2 text-xs ${
                      isCorrect
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 text-[#0F6B4E] dark:text-[#6EE7B7]'
                        : 'bg-amber-50 dark:bg-amber-950/30 text-[#9A6E18] dark:text-[#FDE68A]'
                    }`}
                  >
                    <span className="font-semibold">
                      {isCorrect ? 'Tepat! ' : 'Belum tepat. '}
                    </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
