'use client';
import { Plus } from '@/components/icons';
import { ANSWERS, DOMAINS, labelIn, questionIn, QUESTIONS, scoreLevel } from '@/lib/conformite.mjs';
import { fill } from '@/lib/i18n.mjs';

const needsAction = (a) => a === 'non' || a === 'partiel';

// canPlan : seul Equimarge ajoute des actions au plan ; le client voit l'action recommandée.
// t : textes dans la langue de la page (voir Workspace.jsx).
export default function Questionnaire({ t, answers, scores, domain, actions, canPlan = false, onAnswer, onAddActions }) {
  const tq = t.questionnaire;
  const pct = (v) => (v === null ? '–' : fill(t.percent, { n: Math.round(v * 100) }));
  const inPlan = new Set(actions.map((a) => a.source).filter(Boolean));

  return (
    <div className="stack">
      <p className="note" style={{ margin: 0 }}>{tq.note}{!canPlan && tq.visible}</p>
      {DOMAINS.filter((d) => !domain || d.key === domain).map((d) => {
        const qs = QUESTIONS.filter((q) => q.domain === d.key).map((q) => questionIn(t, q));
        const s = scores.find((x) => x.key === d.key);
        const level = scoreLevel(s.score);
        const missing = qs.filter((q) => needsAction(answers[q.key]) && !inPlan.has(q.key));
        return (
          <section key={d.key} className="panel">
            <div className="panel-head">
              <h2>{labelIn(t, d.label)}</h2>
              <span className="row" style={{ gap: 8 }}>
                {s.answered === 0 ? (
                  <span className="note">{fill(tq.questions, { total: s.total })}</span>
                ) : (
                  <>
                    <span className="note">{fill(tq.progress, { answered: s.answered, total: s.total, score: pct(s.score) })}</span>
                    <span className={'pill ' + level.state}>{labelIn(t, level.label)}</span>
                  </>
                )}
              </span>
            </div>
            {qs.map((q) => {
              const a = answers[q.key];
              return (
                <div key={q.key} className="question">
                  <p id={`q-${q.key}`}>{q.text}</p>
                  <div className="answers" role="radiogroup" aria-labelledby={`q-${q.key}`}>
                    {ANSWERS.map((o) => (
                      <button
                        key={o.key}
                        type="button"
                        role="radio"
                        aria-checked={a === o.key}
                        className={'a-' + o.key}
                        onClick={() => onAnswer(q.key, o.key)}
                      >
                        {labelIn(t, o.label)}
                      </button>
                    ))}
                  </div>
                  {needsAction(a) && (
                    <div className="q-action">
                      <span>{fill(tq.action, { action: q.action })}</span>
                      {inPlan.has(q.key) ? (
                        <span className="pill ok">{tq.inPlan}</span>
                      ) : !canPlan ? null : (
                        <button type="button" className="btn ghost sm" onClick={() => onAddActions([q])}>
                          <Plus size={14} />Ajouter au plan
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {canPlan && missing.length > 1 && (
              <div className="row" style={{ marginTop: 14 }}>
                <button type="button" className="btn sm" onClick={() => onAddActions(missing)}>
                  <Plus size={14} />Ajouter les {missing.length} actions recommandées au plan
                </button>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
