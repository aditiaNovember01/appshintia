import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
  Image,
  StatusBar,
  ActivityIndicator
} from 'react-native';
import { Input } from 'react-native-elements';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ipAddress } from './IpPublic';

// Luxury Theme Colors
const COLORS = {
  primary: '#1A237E', // Deep Navy
  secondary: '#D4AF37', // Gold
  background: '#FAFAFA',
  text: '#333333',
  white: '#FFFFFF',
  inputBg: 'rgba(255, 255, 255, 0.15)',
};

type LoginProps = {
  navigation: any;
  onLoginSuccess?: (token: string) => void;
};

const LoginForm: React.FC<LoginProps> = ({ navigation, onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Perhatian', 'Username dan Password wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${ipAddress}/login`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        await AsyncStorage.setItem('userToken', data.token);
        await AsyncStorage.setItem('userData', JSON.stringify(data.user));
        onLoginSuccess?.(data.token);
      } else {
        Alert.alert('Login Gagal', data.message || 'Username atau password salah.');
      }
    } catch (error) {
      Alert.alert('Error', 'Terjadi kesalahan koneksi.');
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[COLORS.primary, '#000051']}
      style={styles.gradientBackground}
    >
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      <View style={styles.container}>
        {/* Logo Section */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/logo/logo1.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={styles.subtitle}>Selamat Datang Kembali</Text>
        </View>

        <View style={styles.formContainer}>
          <Input
            placeholder="Username"
            placeholderTextColor="#AAA"
            leftIcon={<MaterialIcon name="account-circle" size={24} color={COLORS.secondary} />}
            value={username}
            onChangeText={setUsername}
            inputStyle={styles.inputStyle}
            autoCapitalize="none"
            containerStyle={styles.inputContainer}
            inputContainerStyle={styles.inputField}
          />

          <Input
            placeholder="Password"
            placeholderTextColor="#AAA"
            leftIcon={<MaterialIcon name="lock" size={24} color={COLORS.secondary} />}
            value={password}
            onChangeText={setPassword}
            inputStyle={styles.inputStyle}
            secureTextEntry
            containerStyle={styles.inputContainer}
            inputContainerStyle={styles.inputField}
          />

          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.primary} />
            ) : (
              <Text style={styles.textLoginButton}>MASUK SEKARANG</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.registerLink}>
            <Text style={styles.registerText}>
              Belum punya akun? <Text style={styles.registerHighlight}>Daftar Disini</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBackground: {
    flex: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logoImage: {
    width: 250,
    height: 80,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#D0D0D0',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  formContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  inputContainer: {
    marginBottom: 10,
    paddingHorizontal: 0,
  },
  inputField: {
    borderBottomWidth: 0,
    backgroundColor: COLORS.inputBg,
    borderRadius: 10,
    paddingHorizontal: 15,
    height: 50,
  },
  inputStyle: {
    color: COLORS.white,
    fontSize: 16,
  },
  loginButton: {
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    borderRadius: 10,
    paddingVertical: 15,
    width: '100%',
    marginTop: 10,
    elevation: 5,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  textLoginButton: {
    color: COLORS.primary,
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 1,
  },
  registerLink: {
    marginTop: 25,
    alignItems: 'center',
  },
  registerText: {
    textAlign: 'center',
    color: '#B0B0B0',
    fontSize: 14,
  },
  registerHighlight: {
    color: COLORS.secondary,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  }
});

export default LoginForm;
