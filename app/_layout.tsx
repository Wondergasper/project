import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import * as Notifications from 'expo-notifications';
import notificationService from '@/lib/notificationService';

function RootLayoutNav() {
  const { session, profile, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  
  // Handle notification responses
  useEffect(() => {
    const responseListener = notificationService.addNotificationResponseListener((response) => {
      const data = response.notification.request.content.data;
      if (data?.deep_link) {
        router.push(data.deep_link);
      }
    });

    // Get the device token for push notifications
    if (!process.env.EXPO_PUBLIC_USE_MOCK_BACKEND) {
      notificationService.getDeviceToken().then(token => {
        if (token) {
          console.log('Device token:', token);
          // In a real app, you would save this token to your backend
        }
      });
    }

    return () => {
      responseListener?.();
    };
  }, []);

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    if (!session && !inAuthGroup) {
      router.replace('/(auth)/phone-auth');
    } else if (session && !profile && !inAuthGroup) {
      router.replace('/(auth)/complete-profile');
    } else if (session && profile && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [session, profile, loading, segments]);

  // If we're still loading, show a loading screen
  if (loading) {
    return (
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="+not-found" />
      </Stack>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

export default function RootLayout() {
  useFrameworkReady();

  return (
    <AuthProvider>
      <RootLayoutNav />
      <StatusBar style="auto" />
    </AuthProvider>
  );
}
