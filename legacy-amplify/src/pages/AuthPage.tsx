import { useEffect } from 'react';
import { Authenticator, useAuthenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { useNavigate } from 'react-router-dom';

function AuthRedirect() {
  const { authStatus } = useAuthenticator();
  const navigate = useNavigate();

  useEffect(() => {
    if (authStatus === 'authenticated') {
      navigate('/');
    }
  }, [authStatus, navigate]);

  return null;
}

export default function AuthPage() {
  return (
    <div className="flex min-h-[calc(100vh-56px)] items-center justify-center px-4">
      <div className="w-full max-w-md">
        <h1 className="mb-6 text-center text-2xl font-bold text-gray-800">ログイン / 登録</h1>
        <Authenticator
          signUpAttributes={['email']}
          components={{
            Header() {
              return (
                <div className="mb-4 text-center text-sm text-gray-500">
                  ログインすると結果の保存と履歴の確認ができます
                </div>
              );
            },
          }}
        >
          <AuthRedirect />
        </Authenticator>
      </div>
    </div>
  );
}
