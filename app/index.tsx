import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../services/supabase';
import { ChevronRight } from 'lucide-react-native';

export default function WelcomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.replace('/(tabs)');
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        router.replace('/(tabs)');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FF6B00" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.logoCircle}>
            <Text style={styles.logoText}>SL</Text>
        </View>
        <Text style={styles.title}>SwishLog</Text>
        <Text style={styles.subtitle}>Turn your summer shooting into a game.</Text>
      </View>

      <View style={styles.features}>
        <View style={styles.feature}>
          <View style={styles.dot} />
          <Text style={styles.featureText}>Track every make and miss</Text>
        </View>
        <View style={styles.feature}>
          <View style={styles.dot} />
          <Text style={styles.featureText}>Custom workouts from your coach</Text>
        </View>
        <View style={styles.feature}>
          <View style={styles.dot} />
          <Text style={styles.featureText}>Compete on team leaderboards</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.primaryBtn} 
        onPress={() => router.push('/auth')}
      >
        <Text style={styles.primaryBtnText}>Get Started</Text>
        <ChevronRight size={20} color="#fff" />
      </TouchableOpacity>

      <Text style={styles.footer}>The 10,000 Shot Club starts here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 30,
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FF6B00',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  logoText: {
    color: '#fff',
    fontSize: 40,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginTop: 12,
    textAlign: 'center',
    lineHeight: 24,
  },
  features: {
    marginBottom: 50,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF6B00',
    marginRight: 12,
  },
  featureText: {
    fontSize: 16,
    color: '#444',
  },
  primaryBtn: {
    backgroundColor: '#1a1a1a',
    height: 64,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  footer: {
    fontSize: 14,
    color: '#aaa',
    textAlign: 'center',
    marginTop: 30,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
