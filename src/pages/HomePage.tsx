import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="mb-4 text-4xl font-bold text-primary-700">VocabLevel</h1>
        <p className="mb-2 text-xl text-gray-600">英語語彙力測定テスト</p>
        <p className="mb-8 text-gray-500">
          50問の適応型テストであなたの語彙力を正確に測定します。
          レベルに合わせて難易度が自動調整されます。
        </p>

        <div className="mb-6 rounded-lg bg-white p-4 shadow-sm">
          <ul className="space-y-2 text-left text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <span className="text-primary-500">✓</span> 英→日 / 日→英の5択クイズ
            </li>
            <li className="flex items-center gap-2">
              <span className="text-primary-500">✓</span> AIが難易度を自動調整
            </li>
            <li className="flex items-center gap-2">
              <span className="text-primary-500">✓</span> 推定語彙数と学習アドバイス
            </li>
            <li className="flex items-center gap-2">
              <span className="text-primary-500">✓</span> 登録不要で即スタート
            </li>
          </ul>
        </div>

        <button
          data-testid="start-quiz-button"
          onClick={() => navigate('/assess')}
          className="w-full rounded-lg bg-primary-600 px-8 py-4 text-lg font-semibold text-white shadow-md transition hover:bg-primary-700 active:scale-95"
        >
          テスト開始
        </button>
      </div>
    </div>
  );
}
