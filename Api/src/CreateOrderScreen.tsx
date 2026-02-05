import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Alert, ScrollView, ActivityIndicator, Modal, Image, StatusBar } from 'react-native';
import { Input } from 'react-native-elements';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'react-native-linear-gradient';
import { ipAddress } from '../IpPublic';

// Luxury Theme Colors
const COLORS = {
    primary: '#1A237E', // Deep Navy
    secondary: '#D4AF37', // Gold
    background: '#FAFAFA',
    white: '#FFFFFF',
    text: '#333333',
    cardBg: '#FFFFFF',
    inputBg: '#F5F5F5',
    success: '#4CAF50',
};

const CreateOrderScreen = ({ navigation }) => {
    const [services, setServices] = useState<any[]>([]);
    const [selectedService, setSelectedService] = useState<any>(null);
    const [catatan, setCatatan] = useState('');
    const [tanggalPesan, setTanggalPesan] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [isFirstOrder, setIsFirstOrder] = useState(false);

    // Success Modal State
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [createdOrderData, setCreatedOrderData] = useState<any>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const servicesResponse = await fetch(`${ipAddress}/layanan`);
            const servicesJson = await servicesResponse.json();
            if (servicesResponse.ok) {
                setServices(servicesJson.data);
            }

            const ordersResponse = await fetch(`${ipAddress}/pesanan`);
            const ordersJson = await ordersResponse.json();

            if (ordersResponse.ok && Array.isArray(ordersJson.data)) {
                let userOrders = ordersJson.data;
                const userDataStr = await AsyncStorage.getItem('userData');
                if (userDataStr) {
                    const userData = JSON.parse(userDataStr);
                    const pelangganId = userData.pelanggan?.pelanggan_id || userData.pelanggan?.id;
                    if (pelangganId) {
                        userOrders = userOrders.filter((o: any) => o.pelanggan_id == pelangganId);
                    }
                }
                setIsFirstOrder(userOrders.length === 0);
            }

        } catch (error) {
            console.log('Error fetching data:', error);
        } finally {
            setPageLoading(false);
        }
    };

    const handleOrder = async () => {
        if (!selectedService) {
            Alert.alert('Perhatian', 'Silakan pilih layanan terlebih dahulu.');
            return;
        }

        setLoading(true);
        try {
            const userDataStr = await AsyncStorage.getItem('userData');
            if (!userDataStr) {
                Alert.alert('Error', 'Data pengguna tidak ditemukan. Silakan login ulang.');
                navigation.replace('Login');
                return;
            }

            const userData = JSON.parse(userDataStr);
            const pelangganId = userData.pelanggan?.pelanggan_id || userData.pelanggan?.id;

            if (!pelangganId) {
                Alert.alert('Error', 'ID Pelanggan tidak ditemukan.');
                setLoading(false);
                return;
            }

            let finalCatatan = catatan;
            if (isFirstOrder) {
                finalCatatan += ' [PROMO: 20% OFF FIRST ORDER]';
            }

            const payload = {
                pelanggan_id: pelangganId,
                layanan_id: selectedService.layanan_id || selectedService.id,
                tanggal_pesan: tanggalPesan,
                catatan: finalCatatan,
            };

            const response = await fetch(`${ipAddress}/pesanan`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (response.ok) {
                // Ensure the order data includes the full service info
                const orderWithService = {
                    ...data.data,
                    layanan: selectedService // Attach the complete service data
                };
                setCreatedOrderData(orderWithService);
                setShowSuccessModal(true);
            } else {
                Alert.alert('Gagal', data.message || 'Gagal membuat pesanan.');
            }

        } catch (error) {
            Alert.alert('Error', `Terjadi kesalahan: ${error}`);
        } finally {
            setLoading(false);
        }
    };

    const getDiscountedPrice = (price: number) => {
        if (isFirstOrder) {
            return price * 0.8;
        }
        return price;
    };

    if (pageLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.secondary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialIcon name="arrow-left" size={24} color={COLORS.secondary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Buat Pesanan</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

                {isFirstOrder && (
                    <LinearGradient colors={[COLORS.secondary, '#C5A028']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.promoBanner}>
                        <MaterialIcon name="tag-heart" size={24} color="#FFF" style={{ marginRight: 15 }} />
                        <View>
                            <Text style={styles.promoText}>Promo Eksklusif Aktif!</Text>
                            <Text style={styles.promoSubText}>Nikmati diskon 20% untuk pesanan pertama Anda.</Text>
                        </View>
                    </LinearGradient>
                )}

                <Text style={styles.sectionLabel}>Layanan Tersedia</Text>
                <View style={styles.servicesContainer}>
                    {services.map((service) => {
                        const isSelected = selectedService?.layanan_id === service.layanan_id;
                        return (
                            <TouchableOpacity
                                key={service.layanan_id || service.id}
                                style={[
                                    styles.serviceCard,
                                    isSelected && styles.selectedCard
                                ]}
                                onPress={() => setSelectedService(service)}
                            >
                                <View style={[
                                    styles.iconContainer,
                                    isSelected ? { backgroundColor: COLORS.primary } : { backgroundColor: '#F0F0F0' }
                                ]}>
                                    <MaterialIcon
                                        name="tshirt-crew"
                                        size={28}
                                        color={isSelected ? COLORS.secondary : "#757575"}
                                    />
                                </View>
                                <Text style={[
                                    styles.serviceName,
                                    isSelected && styles.selectedText
                                ]} numberOfLines={2}>
                                    {service.nama_layanan}
                                </Text>
                                <View style={styles.priceContainer}>
                                    {isFirstOrder ? (
                                        <>
                                            <Text style={styles.servicePriceStrikethrough}>
                                                Rp {service.harga.toLocaleString()}
                                            </Text>
                                            <Text style={styles.servicePriceDiscount}>
                                                Rp {getDiscountedPrice(service.harga).toLocaleString()}
                                            </Text>
                                        </>
                                    ) : (
                                        <Text style={[
                                            styles.servicePrice,
                                            isSelected && styles.selectedText
                                        ]}>
                                            Rp {service.harga.toLocaleString()}
                                        </Text>
                                    )}
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Form Inputs */}
                <View style={styles.formSection}>
                    <Text style={styles.sectionLabel}>Detail Pesanan</Text>

                    <View style={styles.inputWrapper}>
                        <Input
                            label="Catatan Tambahan (Opsional)"
                            labelStyle={styles.inputLabel}
                            placeholder="Contoh: Ukuran L, warna biru navy..."
                            value={catatan}
                            onChangeText={setCatatan}
                            inputContainerStyle={styles.inputContainer}
                            inputStyle={styles.inputStyle}
                            multiline
                            leftIcon={<MaterialIcon name="notebook-outline" size={20} color={COLORS.primary} style={{ marginRight: 5 }} />}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Input
                            label="Tanggal Pesan"
                            labelStyle={styles.inputLabel}
                            value={tanggalPesan}
                            disabled
                            inputContainerStyle={styles.inputContainer}
                            inputStyle={styles.inputStyle}
                            leftIcon={<MaterialIcon name="calendar-clock" size={20} color={COLORS.primary} style={{ marginRight: 5 }} />}
                        />
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.submitButton, (!selectedService || loading) && styles.disabledButton]}
                    onPress={handleOrder}
                    disabled={loading || !selectedService}
                >
                    {loading ? (
                        <ActivityIndicator color={COLORS.primary} />
                    ) : (
                        <Text style={styles.submitButtonText}>KONFIRMASI PESANAN</Text>
                    )}
                </TouchableOpacity>

            </ScrollView>

            {/* Custom Success Modal */}
            <Modal
                visible={showSuccessModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowSuccessModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <MaterialIcon name="check-circle" size={60} color={COLORS.success} />
                        </View>
                        <Text style={styles.modalTitle}>Pesanan Berhasil!</Text>
                        <Text style={styles.modalText}>
                            Terima kasih telah mempercayakan pakaian Anda kepada kami.
                        </Text>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.secondaryButton]}
                                onPress={() => {
                                    setShowSuccessModal(false);
                                    navigation.goBack();
                                }}
                            >
                                <Text style={styles.secondaryButtonText}>Nanti</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalButton, styles.primaryButton]}
                                onPress={() => {
                                    setShowSuccessModal(false);
                                    navigation.replace('Payment', { pesanan: createdOrderData });
                                }}
                            >
                                <Text style={styles.primaryButtonText}>Bayar Sekarang</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.primary,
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
        letterSpacing: 1,
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    sectionLabel: {
        color: COLORS.primary,
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 15,
        marginTop: 10,
        letterSpacing: 0.5,
    },
    servicesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    serviceCard: {
        width: '48%',
        backgroundColor: COLORS.cardBg,
        padding: 15,
        borderRadius: 12,
        marginBottom: 15,
        alignItems: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    selectedCard: {
        borderColor: COLORS.secondary,
        backgroundColor: '#FFFDE7', // Light yellow tint
        borderWidth: 2,
    },
    iconContainer: {
        padding: 10,
        borderRadius: 50,
        marginBottom: 10,
    },
    serviceName: {
        color: '#555',
        fontWeight: '600',
        marginBottom: 8,
        textAlign: 'center',
        height: 40, // Fixed height for 2 lines
    },
    selectedText: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },
    priceContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    servicePrice: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },
    servicePriceStrikethrough: {
        color: '#999',
        textDecorationLine: 'line-through',
        fontSize: 12,
    },
    servicePriceDiscount: {
        color: '#D32F2F', // Red for discount
        fontWeight: 'bold',
        fontSize: 14,
    },
    formSection: {
        backgroundColor: COLORS.white,
        padding: 20,
        borderRadius: 15,
        elevation: 2,
        marginBottom: 25,
    },
    inputWrapper: {
        marginBottom: 5,
    },
    inputLabel: {
        color: '#666',
        fontSize: 14,
        fontWeight: 'normal',
    },
    inputContainer: {
        borderBottomWidth: 1,
        borderColor: '#DDD',
        paddingHorizontal: 0,
    },
    inputStyle: {
        fontSize: 16,
        color: COLORS.text,
    },
    submitButton: {
        backgroundColor: COLORS.primary,
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        elevation: 4,
        shadowColor: COLORS.secondary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    disabledButton: {
        backgroundColor: '#B0BEC5',
        elevation: 0,
    },
    submitButtonText: {
        color: COLORS.secondary,
        fontWeight: '900',
        fontSize: 16,
        letterSpacing: 1,
    },
    promoBanner: {
        padding: 15,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 25,
        elevation: 4,
    },
    promoText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
    promoSubText: {
        color: '#FFF',
        fontSize: 12,
        maxWidth: '90%',
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '85%',
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 30,
        alignItems: 'center',
        elevation: 10,
    },
    modalHeader: {
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 10,
    },
    modalText: {
        textAlign: 'center',
        color: '#666',
        marginBottom: 30,
        lineHeight: 22,
    },
    modalButtons: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
    },
    modalButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginHorizontal: 5,
    },
    secondaryButton: {
        backgroundColor: '#F5F5F5',
        borderWidth: 1,
        borderColor: '#DDD',
    },
    primaryButton: {
        backgroundColor: COLORS.primary,
    },
    secondaryButtonText: {
        color: '#666',
        fontWeight: 'bold',
    },
    primaryButtonText: {
        color: COLORS.secondary, // Gold text on Navy Button
        fontWeight: 'bold',
    },
});

export default CreateOrderScreen;
