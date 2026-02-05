import React, { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Alert, ScrollView, StatusBar, Image, ActivityIndicator } from 'react-native';
import { Input } from 'react-native-elements';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { ipAddress } from './IpPublic';

// Luxury Theme Colors
const COLORS = {
  primary: '#1A237E', // Deep Navy
  secondary: '#D4AF37', // Gold
  background: '#FAFAFA',
  text: '#333333',
  white: '#FFFFFF',
  inputBg: 'rgba(255, 255, 255, 0.15)',
  error: '#FF5252'
};

const RegisterScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [alamat, setAlamat] = useState('');
  const [noHp, setNoHp] = useState('');
  const [loading, setLoading] = useState(false);

  // State untuk error
  const [errors, setErrors] = useState<any>({});

  const handleRegister = async () => {
    setLoading(true);
    setErrors({});

    if (password !== passwordConfirmation) {
      setLoading(false);
      setErrors((prev: any) => ({
        ...prev,
        password_confirmation: 'Konfirmasi password tidak cocok.',
      }));
      return;
    }

    // Basic validation for required fields
    if (!username || !name || !alamat || !noHp || !password) {
      setLoading(false);
      Alert.alert('Perhatian', 'Mohon lengkapi data wajib (Username, Nama, Alamat, No HP, Password).');
      return;
    }

    try {
      const payload = {
        username: username,
        password: password,
        password_confirmation: passwordConfirmation,
        nama_pelanggan: name,
        alamat: alamat,
        no_hp: noHp,
        email: email, // Optional
      };

      const response = await fetch(`${ipAddress}/register`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Pendaftaran Berhasil', 'Akun Anda telah dibuat! Silakan login.', [
          { text: 'OK', onPress: () => navigation.replace('Login') }
        ]);
      } else {
        setLoading(false);

        if (data.errors) {
          const newErrors: any = {};
          if (data.errors.username) newErrors.username = data.errors.username[0];
          if (data.errors.nama_pelanggan) newErrors.nama_pelanggan = data.errors.nama_pelanggan[0];
          if (data.errors.email) newErrors.email = data.errors.email[0];
          if (data.errors.password) newErrors.password = data.errors.password[0];
          if (data.errors.alamat) newErrors.alamat = data.errors.alamat[0];
          if (data.errors.no_hp) newErrors.no_hp = data.errors.no_hp[0];
          if (data.errors.password_confirmation) newErrors.password_confirmation = data.errors.password_confirmation[0];

          setErrors(newErrors);
        } else {
          Alert.alert(
            'Gagal Mendaftar',
            data.message || 'Terjadi kesalahan saat registrasi.',
          );
        }
      }
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', `Terjadi kesalahan koneksi: ${error}`);
    }
  };

  return (
    <LinearGradient
      colors={[COLORS.primary, '#000051']}
      style={styles.gradientBackground}
    >
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>

          <View style={styles.headerContainer}>
            <MaterialIcon name="card-account-details-star-outline" size={60} color={COLORS.secondary} />
            <Text style={styles.title}>Registrasi Akun</Text>
            <Text style={styles.subtitle}>Bergabunglah dengan layanan premium kami</Text>
          </View>

          <View style={styles.formContainer}>
            <Input
              placeholder="Username"
              placeholderTextColor="#AAA"
              leftIcon={<MaterialIcon name="account-circle-outline" size={24} color={COLORS.secondary} />}
              value={username}
              onChangeText={setUsername}
              inputStyle={styles.inputStyle}
              containerStyle={styles.inputContainer}
              inputContainerStyle={styles.inputField}
              autoCapitalize="none"
            />
            {errors.username && <Text style={styles.errorText}>{errors.username}</Text>}

            <Input
              placeholder="Nama Lengkap"
              placeholderTextColor="#AAA"
              leftIcon={<MaterialIcon name="badge-account-outline" size={24} color={COLORS.secondary} />}
              value={name}
              onChangeText={setName}
              inputStyle={styles.inputStyle}
              containerStyle={styles.inputContainer}
              inputContainerStyle={styles.inputField}
            />
            {errors.nama_pelanggan && <Text style={styles.errorText}>{errors.nama_pelanggan}</Text>}

            <Input
              placeholder="Email (Opsional)"
              placeholderTextColor="#AAA"
              leftIcon={<MaterialIcon name="email-outline" size={24} color={COLORS.secondary} />}
              value={email}
              onChangeText={setEmail}
              inputStyle={styles.inputStyle}
              keyboardType="email-address"
              autoCapitalize="none"
              containerStyle={styles.inputContainer}
              inputContainerStyle={styles.inputField}
            />
            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

            <Input
              placeholder="Nomor HP"
              placeholderTextColor="#AAA"
              leftIcon={<MaterialIcon name="cellphone" size={24} color={COLORS.secondary} />}
              value={noHp}
              onChangeText={setNoHp}
              inputStyle={styles.inputStyle}
              keyboardType="phone-pad"
              containerStyle={styles.inputContainer}
              inputContainerStyle={styles.inputField}
            />
            {errors.no_hp && <Text style={styles.errorText}>{errors.no_hp}</Text>}

            <Input
              placeholder="Alamat Lengkap"
              placeholderTextColor="#AAA"
              leftIcon={<MaterialIcon name="map-marker-outline" size={24} color={COLORS.secondary} />}
              value={alamat}
              onChangeText={setAlamat}
              inputStyle={styles.inputStyle}
              containerStyle={styles.inputContainer}
              inputContainerStyle={styles.inputField}
              multiline
            />
            {errors.alamat && <Text style={styles.errorText}>{errors.alamat}</Text>}

            <Input
              placeholder="Password"
              placeholderTextColor="#AAA"
              leftIcon={<MaterialIcon name="lock-outline" size={24} color={COLORS.secondary} />}
              value={password}
              onChangeText={setPassword}
              inputStyle={styles.inputStyle}
              secureTextEntry
              containerStyle={styles.inputContainer}
              inputContainerStyle={styles.inputField}
            />
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

            <Input
              placeholder="Konfirmasi Password"
              placeholderTextColor="#AAA"
              leftIcon={<MaterialIcon name="lock-check-outline" size={24} color={COLORS.secondary} />}
              value={passwordConfirmation}
              onChangeText={setPasswordConfirmation}
              inputStyle={styles.inputStyle}
              secureTextEntry
              containerStyle={styles.inputContainer}
              inputContainerStyle={styles.inputField}
            />
            {errors.password_confirmation && <Text style={styles.errorText}>{errors.password_confirmation}</Text>}

            <TouchableOpacity
              style={styles.registerButton}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color={COLORS.primary} /> : <Text style={styles.textRegisterButton}>DAFTAR SEKARANG</Text>}
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.loginLink}>
            <Text style={styles.loginText}>Sudah punya akun? <Text style={styles.loginHighlight}>Login</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBackground: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingVertical: 40,
  },
  container: {
    marginHorizontal: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: 10,
    letterSpacing: 0.5,
  },
  subtitle: {
    color: '#B0B0B0',
    fontSize: 14,
    marginTop: 5,
  },
  formContainer: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  inputContainer: {
    marginBottom: 5,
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
    color: 'white',
    fontSize: 16,
  },
  registerButton: {
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    borderRadius: 10,
    paddingVertical: 15,
    marginTop: 20,
    elevation: 5,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
  },
  textRegisterButton: {
    color: COLORS.primary,
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 1,
  },
  loginLink: {
    marginTop: 30,
    alignItems: 'center',
  },
  loginText: {
    textAlign: 'center',
    color: '#B0B0B0',
    fontSize: 14,
  },
  loginHighlight: {
    color: COLORS.secondary,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: -5,
    marginBottom: 10,
    marginLeft: 10,
  },
});

export default RegisterScreen;
