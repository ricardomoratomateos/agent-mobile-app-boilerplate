import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { isAuthenticated } from '../src/services/authService';
import { useRouter, useSegments } from 'expo-router';

function AuthGuard({ children }) {
  const router = useRouter();
  const segments = useSegments();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    async function check() {
      const authenticated = await isAuthenticated();
      const inAuthGroup = segments[0] === 'login' || segments[0] === 'register';

      if (!authenticated && !inAuthGroup) {
        router.replace('/login');
      } else if (authenticated && inAuthGroup) {
        router.replace('/chat');
      }
      setChecked(true);
    }
    check();
  }, [segments]);

  if (!checked) return null;
  return children;
}

export default function RootLayout() {
  return (
    <AuthGuard>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="chat" />
      </Stack>
    </AuthGuard>
  );
}
