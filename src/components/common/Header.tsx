import { Link } from 'react-router-dom';

export default function Header() {

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold text-primary-600" data-testid="header-logo">
          VocabLevel
        </Link>

        <nav className="flex items-center gap-4">
          <Link
            to="/history"
            className="text-sm text-gray-600 hover:text-primary-600"
            data-testid="header-history-link"
          >
            履歴
          </Link>
        </nav>
      </div>
    </header>
  );
}
