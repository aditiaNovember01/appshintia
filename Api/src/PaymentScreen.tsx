import React, { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Alert, ScrollView, StatusBar, ActivityIndicator } from 'react-native';
import { Input } from 'react-native-elements';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { ipAddress } from '../IpPublic';

// Luxury Theme Colors
const COLORS = {
    primary: '#1A237E', // Deep Navy
    secondary: '#D4AF37', // Gold
    background: '#FAFAFA',
    text: '#333333',
    white: '#FFFFFF',
    cardBg: '#FFFFFF',
};

const PaymentScreen = ({ navigation, route }) => {
    const { pesanan } = route.params;

    const [metodeBayar, setMetodeBayar] = useState('cash'); // cash, transfer, ewallet
    const [jumlahBayar, setJumlahBayar] = useState(pesanan.layanan?.harga ? String(pesanan.layanan.harga) : '');
    const [loading, setLoading] = useState(false);

    const handlePayment = async () => {
        if (!jumlahBayar) {
            Alert.alert('Perhatian', 'Masukkan jumlah pembayaran.');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                pesanan_id: pesanan.pesanan_id || pesanan.id,
                tanggal_bayar: new Date().toISOString().split('T')[0],
                metode_bayar: metodeBayar,
                jumlah_bayar: jumlahBayar,
                status_bayar: 'lunas',
            };

            const response = await fetch(`${ipAddress}/pembayaran`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (response.ok) {
                Alert.alert('Sukses', 'Pembayaran berhasil dikonfirmasi!', [
                    {
                        text: 'OK',
                        onPress: () => {
                            // Navigate to Activity Tab in MainApp
                            navigation.navigate('MainApp', { screen: 'Activity' });
                        }
                    }
                ]);
            } else {
                Alert.alert('Gagal', data.message || 'Pembayaran gagal.');
            }

        } catch (error) {
            Alert.alert('Error', `Terjadi kesalahan: ${error}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialIcon name="arrow-left" size={24} color={COLORS.secondary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Konfirmasi Pembayaran</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                {/* Order Summary Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Ringkasan Pesanan</Text>
                    <View style={styles.divider} />

                    <View style={styles.row}>
                        <Text style={styles.label}>Order ID</Text>
                        <Text style={styles.value}>#{pesanan.pesanan_id || pesanan.id}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>Layanan</Text>
                        <Text style={styles.value}>{pesanan.layanan?.nama_layanan || '-'}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>Tanggal</Text>
                        <Text style={styles.value}>{pesanan.tanggal_pesan}</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.row}>
                        <Text style={[styles.label, { fontWeight: 'bold', color: COLORS.primary }]}>Total Tagihan</Text>
                        <Text style={[styles.value, { color: '#D32F2F', fontSize: 18 }]}>Rp {(pesanan.layanan?.harga || 0).toLocaleString()}</Text>
                    </View>
                </View>

                {/* Payment Methods */}
                <Text style={styles.sectionLabel}>Metode Pembayaran</Text>
                <View style={styles.methodsContainer}>
                    {['cash', 'transfer', 'ewallet'].map((method) => {
                        const isSelected = metodeBayar === method;
                        return (
                            <TouchableOpacity
                                key={method}
                                style={[
                                    styles.methodCard,
                                    isSelected && styles.selectedMethod
                                ]}
                                onPress={() => setMetodeBayar(method)}
                            >
                                <MaterialIcon
                                    name={method === 'cash' ? 'cash' : method === 'transfer' ? 'bank' : 'cellphone'}
                                    size={28}
                                    color={isSelected ? COLORS.primary : '#888'}
                                />
                                <Text style={[
                                    styles.methodText,
                                    isSelected && styles.selectedMethodText
                                ]}>
                                    {method.toUpperCase()}
                                </Text>
                                {isSelected && (
                                    <View style={styles.checkIcon}>
                                        <MaterialIcon name="check-circle" size={16} color={COLORS.primary} />
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Amount Input */}
                <Text style={styles.sectionLabel}>Nominal Pembayaran</Text>
                <View style={styles.inputCard}>
                    <Input
                        placeholder="Rp 0"
                        value={jumlahBayar}
                        onChangeText={setJumlahBayar}
                        keyboardType="numeric"
                        inputStyle={styles.inputStyle}
                        containerStyle={styles.inputContainer}
                        inputContainerStyle={{ borderBottomWidth: 0 }}
                        leftIcon={<Text style={{ color: COLORS.primary, fontSize: 18, marginRight: 5, fontWeight: 'bold' }}>Rp</Text>}
                    />
                </View>

                {/* Pay Button */}
                <TouchableOpacity style={styles.payButton} onPress={handlePayment} disabled={loading}>
                    {loading ? (
                        <ActivityIndicator color={COLORS.secondary} />
                    ) : (
                        <Text style={styles.payButtonText}>BAYAR SEKARANG</Text>
                    )}
                </TouchableOpacity>

            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 15,
        paddingHorizontal: 20,
        backgroundColor: COLORS.primary,
        elevation: 5,
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.white,
        textTransform: 'uppercase',
    },
    content: {
        padding: 20,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 15,
        padding: 20,
        elevation: 3,
        marginBottom: 25,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 5,
    },
    divider: {
        height: 1,
        backgroundColor: '#EEE',
        marginVertical: 10,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    label: {
        color: '#666',
        fontSize: 14,
    },
    value: {
        color: '#333',
        fontWeight: 'bold',
        fontSize: 14,
    },
    sectionLabel: {
        color: COLORS.primary,
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 15,
        marginLeft: 5,
    },
    methodsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 25,
    },
    methodCard: {
        width: '31%',
        backgroundColor: 'white',
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#DDD',
        position: 'relative',
    },
    selectedMethod: {
        borderColor: COLORS.secondary,
        backgroundColor: '#FFFDE7',
        borderWidth: 2,
    },
    methodText: {
        color: '#888',
        marginTop: 8,
        fontSize: 11,
        fontWeight: 'bold',
    },
    selectedMethodText: {
        color: COLORS.primary,
    },
    checkIcon: {
        position: 'absolute',
        top: 5,
        right: 5,
    },
    inputCard: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 5,
        borderWidth: 1,
        borderColor: '#DDD',
        marginBottom: 30,
    },
    inputContainer: {
        paddingHorizontal: 10,
    },
    inputStyle: {
        color: COLORS.primary,
        fontSize: 20,
        fontWeight: 'bold',
    },
    payButton: {
        backgroundColor: COLORS.primary,
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        elevation: 5,
        shadowColor: COLORS.secondary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
    },
    payButtonText: {
        color: COLORS.secondary,
        fontWeight: '900',
        fontSize: 16,
        letterSpacing: 1,
    },
});

export default PaymentScreen;
