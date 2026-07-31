import { useState, useEffect, useCallback } from 'react';
import { getCurrentUser, signOut } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

function getClient() {
  return generateClient<Schema>();
}

interface AuthUser {
  userId: string;
  email: string;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser();
      setUser({ userId: currentUser.userId, email: currentUser.signInDetails?.loginId || '' });
      setIsAuthenticated(true);
    } catch {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();

    const hubListener = Hub.listen('auth', ({ payload }) => {
      switch (payload.event) {
        case 'signedIn':
          checkAuth();
          break;
        case 'signedOut':
          setUser(null);
          setIsAuthenticated(false);
          break;
      }
    });

    return () => hubListener();
  }, [checkAuth]);

  const handleSignOut = useCallback(async () => {
    await signOut();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const migrateGuestResults = useCallback(
    async (guestSessionIds: string[]) => {
      if (!user || guestSessionIds.length === 0) return;

      // Update QuizSession and UserResult records with the authenticated userId
      for (const sessionId of guestSessionIds) {
        try {
          await getClient().models.QuizSession.update({
            id: sessionId,
            userId: user.userId,
          });

          // Find and update associated UserResult
          const results = await getClient().models.UserResult.list({
            filter: { sessionId: { eq: sessionId } },
          });
          for (const result of results.data) {
            await getClient().models.UserResult.update({
              id: result.id,
              userId: user.userId,
            });
          }
        } catch (error) {
          console.error(`Failed to migrate session ${sessionId}:`, error);
        }
      }
    },
    [user],
  );

  return {
    user,
    isAuthenticated,
    isLoading,
    signOut: handleSignOut,
    migrateGuestResults,
  };
}
