// app/page.tsx
"use client";

import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function Home() {
  // 52項目分の回答（ここではとりあえず0で初期化）
  const [answers, setAnswers] = useState<number[]>(Array(52).fill(0));
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (index: number, value: number) => {
    const next = [...answers];
    next[index] = value;
    setAnswers(next);
  };

  const handleSubmit = async () => {
    if (!API_URL) {
      setError("APIのURLが設定されていません（NEXT_PUBLIC_API_URL）。");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`API error: ${res.status} ${text}`);
      }

      const data = await res.json();
      setResult(data.prediction);
    } catch (e: any) {
      setError(e.message ?? "予期しないエラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ padding: "32px", maxWidth: 800, margin: "0 auto" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "16px" }}>
        アンケート（52項目）
      </h1>

      <p style={{ marginBottom: "16px" }}>
        各設問に数値で回答してください（仮で0〜5など）。後で自由回答や選択肢に変更可能です。
      </p>

      <div
        style={{
          maxHeight: "400px",
          overflowY: "auto",
          border: "1px solid #ddd",
          padding: "8px",
          marginBottom: "16px",
        }}
      >
        {answers.map((v, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "8px",
              gap: "8px",
            }}
          >
            <label style={{ width: "120px" }}>Q{i + 1}</label>
            <input
              type="number"
              value={v}
              onChange={(e) => handleChange(i, Number(e.target.value))}
              style={{ flex: 1, padding: "4px 8px" }}
            />
          </div>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        style={{
          padding: "8px 16px",
          fontSize: "16px",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "送信中..." : "送信して予測"}
      </button>

      {error && (
        <p style={{ color: "red", marginTop: "16px", whiteSpace: "pre-wrap" }}>
          エラー: {error}
        </p>
      )}

      {result !== null && !error && (
        <p style={{ color: "green", marginTop: "16px", fontSize: "18px" }}>
          予測結果: {result}
        </p>
      )}
    </main>
  );
}

