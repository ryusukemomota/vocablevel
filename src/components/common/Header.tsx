import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Header() {
  const { user, isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold text-primary-600" data-testid="header-logo">
          VocabLevel
        </Link>

        <nav className="flex items-center gap-4">
          {isAuthenticated && (
            <Link
              to="/history"
              className="text-sm text-gray-600 hover:text-primary-600"
              data-testid="header-history-link"
            >
              履歴
            </Link>
          )}

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">{user?.email}</span>
              <button
                onClick={signOut}
                className="rounded bg-gray-100 px-3 py-1 text-xs text-gray-600 hover:bg-gray-200"
                data-testid="header-signout-button"
              >
                ログアウト
              </button>
            </div>
          ) : (
            <button
              onClick={() => navigate('/auth')}
              className="rounded bg-primary-100 px-3 py-1 text-sm text-primary-700 hover:bg-primary-200"
              data-testid="header-login-button"
            >
              ログイン
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
