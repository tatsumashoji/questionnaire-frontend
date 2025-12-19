"use client";

import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const QUESTIONS: string[] = [
  "朝食は食べますか？",
  "昼食は食べますか？",
  "夕食は食べますか？",
  "間食をしますか？",
  "夜食をしますか？",
  "摂取カロリーに注意していますか？",
  "摂取カロリー制限をしていますか？",
  "糖質制限をしていますか？",
  "毎日野菜を食べていますか？",
  "毎日果物を食べていますか？",
  "週に1回以上ナッツを食べていますか？",
  "週に1回以上ヨーグルトまたはケフィアを食べていますか？",
  "週に1回以上加工食品を食べていますか？",
  "週に1回以上オメガ3脂肪酸食品を食べていますか？",
  "週に1回以上鶏肉を食べていますか？",
  "週に1回以上赤身肉を食べていますか？",
  "週に1回以上精製穀物を食べていますか？",
  "週に1回以上全粒穀物を食べていますか？",
  "毎日乳酸菌飲料を飲んでいますか？",
  "毎日コーヒーを飲んでいますか？",
  "毎日お茶を飲んでいますか？",
  "毎日ソフトドリンクを飲んでいますか？",
  "毎日水を飲んでいますか？",
  "人工甘味料を食品や飲み物に添加していますか？",
  "週に1回以上アルコールを摂取していますか？",
  "毎日アルコールを摂取していますか？",
  "サプリメントを摂取していますか？",
  "睡眠の質は良いですか？",
  "24時前に就寝していますか？",
  "睡眠時間は6時間以上ですか？",
  "平日と週末で睡眠時間に大きな差はありますか？",
  "過去一ヶ月の睡眠の質は良いですか？",
  "就寝30分前にリラックスの時間をとっていますか？",
  "就寝前6時間以内にコーヒーを飲みますか？",
  "週に1回以上柔軟運動をしていますか？",
  "週に1回以上低強度のレジスタンス運動をしていますか？",
  "週に1回以上中程度のレジスタンス運動をしていますか？",
  "週に1回以上低強度の有酸素運動をしていますか？",
  "週に1回以上中程度の有酸素運動をしていますか？",
  "週に1回以上高強度の間欠運動をしていますか？",
  "週に1回以上肉体労働をしていますか？",
  "1日に8時間以上座っていますか？",
  "週に1回以上サウナに行きますか？",
  "週に1回以上岩盤浴に行きますか？",
  "紙タバコによる喫煙をしていますか？",
  "電子タバコによる喫煙をしていますか？",
  "過去に喫煙をしていましたか？",
  "過去に受動喫煙をしていましたか？",
  "自然の中で過ごす時間は多いですか？",
  "毎日日光浴をしていますか？",
  "ペットを飼っていますか？",
  "月に1回以上歯科検診を受診していますか？"
];

type Answer = 0 | 1 | null;
type SexAnswer = 0 | 1 | null; // 0: 男性, 1: 女性

export default function Home() {
  const [sex, setSex] = useState<SexAnswer>(null);
  const [age, setAge] = useState<string>("");
  const [answers, setAnswers] = useState<Answer[]>(Array(QUESTIONS.length).fill(null));
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const answeredLifestyleCount = answers.filter((a) => a !== null).length;
  const answeredSex = sex !== null ? 1 : 0;
  const answeredAge = age.trim() !== "" ? 1 : 0;
  const totalQuestions = QUESTIONS.length + 2; // 性別 + 年齢 + 52項目
  const answeredCount = answeredLifestyleCount + answeredSex + answeredAge;
  const progress = Math.round((answeredCount / totalQuestions) * 100);

  const handleAnswerChange = (index: number, value: Answer) => {
    const next = [...answers];
    next[index] = value;
    setAnswers(next);
  };

  const handleSubmit = async () => {
    if (!API_URL) {
      setError("APIのURLが設定されていません（NEXT_PUBLIC_API_URL）。");
      return;
    }

    if (sex === null) {
      setError("性別が未回答です（Q1）。選択してください。");
      return;
    }

    if (age.trim() === "" || Number.isNaN(Number(age))) {
      setError("年齢が未入力、または数値として不正です（Q2）。正しい年齢を入力してください。");
      return;
    }

    const firstUnansweredIndex = answers.findIndex((a) => a === null);
    if (firstUnansweredIndex !== -1) {
      // Q1: 性別, Q2: 年齢 なので +3
      setError(`未回答の設問があります（Q${firstUnansweredIndex + 3}）。すべて回答してください。`);
      return;
    }

    const numericAnswersLifestyle = answers.map((v) => (v === null ? 0 : v)); // 念のため
    const sexValue = sex as 0 | 1;
    const ageValue = Number(age);

    const payloadAnswers = [sexValue, ageValue, ...numericAnswersLifestyle];

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: payloadAnswers })
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`API error: ${res.status} ${text}`);
      }

      const data = await res.json();
      setResult(data.prediction);
    } catch (e: any) {
      setError(e.message ?? "予期しないエラーが発生しました。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <div className="overlay" />
      <div className="container">
        <header className="header">
          <h1 className="title">簡易版 生物学的年齢測定アンケート</h1>
          <p className="subtitle">
            性別・年齢と52項目のライフスタイル質問項目に回答してください。
            ※ 回答内容および結果は保存されません。
          </p>
        </header>

        <section className="card">
          <div className="card-header">
            <div className="progress-label">
              回答状況：{answeredCount}/{totalQuestions}（{progress}%）
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="questions">
            {/* Q1: 性別 */}
            <div className="question-row">
              <div className="question-meta">
                <span className="question-number">Q1</span>
                <p className="question-text">性別を選択してください。</p>
              </div>
              <div className="answer-buttons">
                <button
                  type="button"
                  className={
                    "answer-button yes" + (sex === 0 ? " selected" : "")
                  }
                  onClick={() => setSex(0)}
                >
                  男性
                </button>
                <button
                  type="button"
                  className={
                    "answer-button no" + (sex === 1 ? " selected" : "")
                  }
                  onClick={() => setSex(1)}
                >
                  女性
                </button>
              </div>
            </div>

            {/* Q2: 年齢 */}
            <div className="question-row">
              <div className="question-meta">
                <span className="question-number">Q2</span>
                <p className="question-text">年齢を入力してください。</p>
              </div>
              <div className="answer-buttons">
                <input
                  type="number"
                  min={0}
                  className="age-input"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="例: 45"
                />
              </div>
            </div>

            {/* Q3〜: ライフスタイル52項目 */}
            {QUESTIONS.map((q, index) => {
              const selected = answers[index];
              return (
                <div key={index} className="question-row">
                  <div className="question-meta">
                    <span className="question-number">Q{index + 3}</span>
                    <p className="question-text">{q}</p>
                  </div>
                  <div className="answer-buttons">
                    <button
                      type="button"
                      className={
                        "answer-button yes" +
                        (selected === 1 ? " selected" : "")
                      }
                      onClick={() => handleAnswerChange(index, 1)}
                    >
                      はい
                    </button>
                    <button
                      type="button"
                      className={
                        "answer-button no" +
                        (selected === 0 ? " selected" : "")
                      }
                      onClick={() => handleAnswerChange(index, 0)}
                    >
                      いいえ
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card-footer">
            <button
              type="button"
              className="submit-button"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "解析中..." : "回答を送信して解析する"}
            </button>

            {error && (
              <p className="message error">
                {error}
              </p>
            )}

            {result !== null && !error && (
              <div className="result-box">
                <div className="result-label">あなたの生物学的年齢</div>
                <div className="result-value">{result}</div>
              </div>
            )}
          </div>
        </section>
      </div>

      <style jsx>{`
        .page {
          min-height: 100vh;
          padding: 32px 16px;
          background: radial-gradient(circle at top left, #e0f2fe, #fdf2ff 35%, #f4f4ff 70%);
          display: flex;
          justify-content: center;
          align-items: flex-start;
          position: relative;
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Text",
            "Helvetica Neue", Arial, sans-serif;
        }

        .overlay {
          position: fixed;
          inset: 0;
          pointer-events: none;
          background: radial-gradient(circle at 0 0, rgba(255, 255, 255, 0.8), transparent 50%),
            radial-gradient(circle at 100% 100%, rgba(255, 255, 255, 0.9), transparent 40%);
          opacity: 0.9;
          z-index: 0;
        }

        .container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 960px;
        }

        .header {
          margin-bottom: 24px;
          text-align: left;
        }

        .title {
          font-size: 28px;
          font-weight: 700;
          letter-spacing: 0.02em;
          color: #111827;
          margin: 0 0 8px;
        }

        .subtitle {
          margin: 0;
          color: #4b5563;
          font-size: 14px;
          line-height: 1.6;
        }

        .card {
          background: rgba(255, 255, 255, 0.96);
          border-radius: 20px;
          box-shadow:
            0 20px 40px rgba(15, 23, 42, 0.08),
            0 0 0 1px rgba(148, 163, 184, 0.2);
          padding: 20px 20px 24px;
          backdrop-filter: blur(12px);
        }

        .card-header {
          margin-bottom: 16px;
        }

        .progress-label {
          font-size: 13px;
          color: #6b7280;
          margin-bottom: 6px;
        }

        .progress-bar {
          width: 100%;
          height: 8px;
          border-radius: 999px;
          background: #e5e7eb;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #38bdf8, #6366f1);
          transition: width 0.25s ease-out;
        }

        .questions {
          max-height: 460px;
          overflow-y: auto;
          padding-right: 4px;
          margin: 8px -4px 12px 0;
        }

        .questions::-webkit-scrollbar {
          width: 7px;
        }

        .questions::-webkit-scrollbar-track {
          background: transparent;
        }

        .questions::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.7);
          border-radius: 999px;
        }

        .question-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 10px 8px;
          border-radius: 12px;
          transition: background 0.15s ease-out, transform 0.1s ease-out;
        }

        .question-row:nth-child(odd) {
          background: rgba(249, 250, 251, 0.8);
        }

        .question-row:hover {
          background: rgba(239, 246, 255, 0.9);
          transform: translateY(-1px);
        }

        .question-meta {
          flex: 1 1 auto;
          min-width: 0;
        }

        .question-number {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 600;
          color: #2563eb;
          background: #dbeafe;
          margin-right: 8px;
        }

        .question-text {
          display: inline;
          font-size: 14px;
          color: #111827;
          line-height: 1.5;
        }

        .answer-buttons {
          flex: 0 0 auto;
          display: inline-flex;
          gap: 8px;
          align-items: center;
        }

        .answer-button {
          min-width: 72px;
          height: 32px;
          border-radius: 999px;
          border: 1px solid transparent;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          padding: 0 16px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition:
            background 0.15s ease-out,
            color 0.15s ease-out,
            border-color 0.15s ease-out,
            transform 0.07s ease-out,
            box-shadow 0.07s ease-out;
          background: #f9fafb;
          color: #374151;
        }

        .answer-button.yes {
          border-color: #bae6fd;
        }

        .answer-button.no {
          border-color: #fecaca;
        }

        .answer-button:hover {
          transform: translateY(-0.5px);
          box-shadow: 0 1px 4px rgba(15, 23, 42, 0.15);
        }

        .answer-button.yes:hover {
          background: #e0f2fe;
          border-color: #7dd3fc;
        }

        .answer-button.no:hover {
          background: #fee2e2;
          border-color: #fca5a5;
        }

        .answer-button.selected.yes {
          background: linear-gradient(135deg, #38bdf8, #6366f1);
          color: white;
          border-color: transparent;
        }

        .answer-button.selected.no {
          background: linear-gradient(135deg, #f97373, #fb7185);
          color: white;
          border-color: transparent;
        }

        .age-input {
          height: 32px;
          padding: 0 12px;
          border-radius: 999px;
          border: 1px solid #d1d5db;
          font-size: 13px;
          min-width: 120px;
          outline: none;
          transition: border-color 0.15s ease-out, box-shadow 0.15s ease-out;
        }

        .age-input:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 1px rgba(129, 140, 248, 0.35);
        }

        .card-footer {
          border-top: 1px dashed #e5e7eb;
          padding-top: 14px;
          margin-top: 4px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .submit-button {
          width: 100%;
          height: 40px;
          border-radius: 999px;
          border: none;
          font-size: 14px;
          font-weight: 600;
          color: white;
          background: linear-gradient(135deg, #4f46e5, #0ea5e9);
          cursor: pointer;
          box-shadow:
            0 10px 20px rgba(37, 99, 235, 0.25),
            0 0 0 1px rgba(191, 219, 254, 0.7);
          transition:
            transform 0.1s ease-out,
            box-shadow 0.1s ease-out,
            opacity 0.15s ease-out;
        }

        .submit-button:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow:
            0 14px 26px rgba(37, 99, 235, 0.35),
            0 0 0 1px rgba(191, 219, 254, 0.9);
        }

        .submit-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          box-shadow: none;
        }

        .message {
          font-size: 13px;
          margin: 0;
        }

        .message.error {
          color: #b91c1c;
          background: #fef2f2;
          border-radius: 10px;
          padding: 8px 10px;
          border: 1px solid #fecaca;
        }

        .result-box {
          margin-top: 2px;
          border-radius: 12px;
          padding: 10px 12px;
          background: linear-gradient(135deg, #ecfdf5, #eff6ff);
          border: 1px solid #bbf7d0;
          display: inline-flex;
          flex-direction: column;
          align-self: flex-start;
        }

        .result-label {
          font-size: 12px;
          color: #166534;
          margin-bottom: 2px;
        }

        .result-value {
          font-size: 20px;
          font-weight: 700;
          color: #065f46;
        }

        @media (max-width: 720px) {
          .page {
            padding: 20px 12px;
          }

          .card {
            padding: 16px 14px 18px;
          }

          .question-row {
            flex-direction: column;
            align-items: flex-start;
          }

          .answer-buttons {
            width: 100%;
            justify-content: flex-start;
            flex-wrap: wrap;
          }

          .answer-button {
            flex: 1;
            justify-content: center;
          }

          .title {
            font-size: 22px;
          }

          .subtitle {
            font-size: 13px;
          }
        }
      `}</style>
    </main>
  );
}
