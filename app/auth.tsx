import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../services/supabase';
import { Mail, Lock, User, Users, ChevronRight } from 'lucide-react-native';

export default function AuthScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [role, setRole] = useState<'player' | 'coach'>('player');

  async function handleAuth() {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.replace('/(tabs)');
      } else {
        // Sign Up
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName,
              role: role,
            }
          }
        });
        if (error) throw error;
        
        if (data.session) {
          // Email confirmation is off — user is auto-logged in
          router.replace('/(tabs)');
        } else if (data.user) {
          Alert.alert('Success', 'Account created! Check your email for verification.');
          setIsLogin(true);
        }
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.logoCircle}>
            <Text style={styles.logoText}>SL</Text>
        </View>
        <Text style={styles.title}>SwishLog</Text>
        <Text style={styles.subtitle}>
            {isLogin ? 'Sign in to track your progress' : 'Join the team and start shooting'}
        </Text>
      </View>

      <View style={styles.form}>
        {!isLogin && (
            <>
                <View style={styles.roleContainer}>
                    <TouchableOpacity 
                        style={[styles.roleBtn, role === 'player' && styles.roleBtnActive]} 
                        onPress={() => setRole('player')}
                    >
                        <Text style={[styles.roleBtnText, role === 'player' && styles.roleBtnTextActive]}>I'm a Player</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.roleBtn, role === 'coach' && styles.roleBtnActive]} 
                        onPress={() => setRole('coach')}
                    >
                        <Text style={[styles.roleBtnText, role === 'coach' && styles.roleBtnTextActive]}>I'm a Coach</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.inputContainer}>
                    <User size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="Display Name"
                        value={displayName}
                        onChangeText={setDisplayName}
                        autoCapitalize="words"
                    />
                </View>

                {role === 'player' && (
                    <View style={styles.inputContainer}>
                        <Users size={20} color="#666" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Team Join Code (Optional)"
                            value={joinCode}
                            onChangeText={setJoinCode}
                            autoCapitalize="characters"
                        />
                    </View>
                )}
            </>
        )}

        <View style={styles.inputContainer}>
          <Mail size={20} color="#666" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputContainer}>
          <Lock size={20} color="#666" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <TouchableOpacity 
            style={styles.authBtn} 
            onPress={handleAuth}
            disabled={loading}
        >
          {loading ? (
              <ActivityIndicator color="#fff" />
          ) : (
              <>
                <Text style={styles.authBtnText}>{isLogin ? 'Sign In' : 'Create Account'}</Text>
                <ChevronRight size={20} color="#fff" />
              </>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
            style={styles.toggleBtn} 
            onPress={() => setIsLogin(!isLogin)}
        >
          <Text style={styles.toggleText}>
            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 30,
    paddingTop: 80,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF6B00',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logoText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  roleBtnActive: {
    backgroundColor: '#FF6B00',
    borderColor: '#FF6B00',
  },
  roleBtnText: {
    color: '#666',
    fontWeight: '600',
  },
  roleBtnTextActive: {
    color: '#fff',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    marginBottom: 15,
    paddingHorizontal: 15,
    height: 56,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#1a1a1a',
  },
  authBtn: {
    backgroundColor: '#1a1a1a',
    height: 56,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    gap: 10,
  },
  authBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  toggleBtn: {
    marginTop: 25,
    alignItems: 'center',
  },
  toggleText: {
    color: '#FF6B00',
    fontSize: 14,
    fontWeight: '600',
  },
});
