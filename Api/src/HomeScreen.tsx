import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Dimensions, ActivityIndicator, Alert, ImageBackground, StatusBar } from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { ipAddress } from '../IpPublic';

const { width } = Dimensions.get('window');

// Luxury Theme Colors
const COLORS = {
    primary: '#1A237E', // Deep Navy
    secondary: '#D4AF37', // Gold
    accent: '#212121', // Dark Grey
    background: '#FAFAFA', // Off-white
    text: '#333333',
    white: '#FFFFFF',
    success: '#4CAF50',
    error: '#B00020'
};

const HomeScreen = ({ navigation }) => {
    const [name, setName] = useState('Pelanggan');
    const [services, setServices] = useState<any[]>([]);
    const [activeOrder, setActiveOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isFirstOrder, setIsFirstOrder] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            // 1. Get User Data from Storage
            const userDataStr = await AsyncStorage.getItem('userData');
            if (userDataStr) {
                const userData = JSON.parse(userDataStr);
                // Prefer nama_pelanggan if available, else username
                const displayName = userData.pelanggan?.nama_pelanggan || userData.username || 'Pelanggan';
                setName(displayName);
            }

            // 2. Fetch Services
            const servicesResponse = await fetch(`${ipAddress}/layanan`);
            const servicesJson = await servicesResponse.json();
            if (servicesResponse.ok) {
                setServices(servicesJson.data);
            }

            // 3. Fetch Orders and find active one
            const ordersResponse = await fetch(`${ipAddress}/pesanan`);
            const ordersJson = await ordersResponse.json();
            if (ordersResponse.ok && Array.isArray(ordersJson.data)) {
                let userOrders = ordersJson.data;

                // Filter by User ID
                if (userDataStr) {
                    const userData = JSON.parse(userDataStr);
                    const pelangganId = userData.pelanggan?.pelanggan_id || userData.pelanggan?.id;
                    if (pelangganId) {
                        userOrders = userOrders.filter((o: any) => o.pelanggan_id == pelangganId);
                    }
                }

                // Check if user has no orders (First Order Discount Eligibility)
                setIsFirstOrder(userOrders.length === 0);

                // Filter for active orders (not selesai or diambil)
                const active = userOrders.find((o: any) =>
                    o.status_pesanan === 'baru' || o.status_pesanan === 'proses' || o.status_pesanan === 'jahit'
                );

                const latest = userOrders[0];
                setActiveOrder(active || latest || null);
            }

        } catch (error) {
            console.log("Error fetching home data:", error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [])
    );

    const getServiceImage = (serviceName: string) => {
        const lower = serviceName.toLowerCase();
        // Updated with more reliable Unsplash IDs/URLs
        if (lower.includes('kemeja')) return 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800&auto=format&fit=crop';
        if (lower.includes('celana')) return 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=800&auto=format&fit=crop';
        if (lower.includes('kebaya') || lower.includes('dress') || lower.includes('wanita')) return 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?q=80&w=800&auto=format&fit=crop';
        if (lower.includes('seragam')) return 'https://images.unsplash.com/photo-1604605801370-3396f9bd9cf0?q=80&w=800&auto=format&fit=crop'; // White shirt for uniform
        if (lower.includes('permak') || lower.includes('jeans')) return 'https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?q=80&w=800&auto=format&fit=crop'; // Denim texture
        if (lower.includes('jahit')) return 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?q=80&w=800&auto=format&fit=crop'; // Sewing thread/machine
        return 'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?q=80&w=800&auto=format&fit=crop'; // General clothes
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

            {/* Luxury Header */}
            <LinearGradient colors={[COLORS.primary, '#283593']} style={styles.header}>
                <View style={styles.headerContent}>
                    <View style={styles.logoContainer}>
                        <Image source={require('../../assets/logo/logo1.png')} style={styles.headerLogo} resizeMode="contain" />
                    </View>

                    <View style={styles.headerRight}>
                        <TouchableOpacity onPress={() => navigation.navigate('Notification')} style={styles.iconButton}>
                            <MaterialIcon name="bell-outline" size={26} color={COLORS.secondary} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('User')}>
                            <Image
                                source={{ uri: 'https://ui-avatars.com/api/?name=' + name + '&background=D4AF37&color=1A237E' }}
                                style={styles.profileImage}
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Greeting Card */}
                <View style={styles.welcomeContainer}>
                    <Text style={styles.welcomeLabel}>Selamat Datang,</Text>
                    <Text style={styles.welcomeName}>{name}</Text>
                </View>

                {/* Hero Section */}
                <View style={styles.heroCard}>
                    <LinearGradient
                        colors={['#1c1c1c', '#333']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.heroGradient}
                    >
                        <View style={styles.heroContent}>
                            <View style={styles.heroTextContainer}>
                                <Text style={styles.heroTitle}>Premium Tailoring</Text>
                                <Text style={styles.heroSubtitle}>Wujudkan pakaian impian Anda</Text>
                                <TouchableOpacity style={styles.heroButton} onPress={() => navigation.navigate('CreateOrder')}>
                                    <Text style={styles.heroButtonText}>PESAN SEKARANG</Text>
                                </TouchableOpacity>
                            </View>
                            {/* Gold Icon Accent */}
                            <MaterialIcon name="crown-outline" size={70} color={COLORS.secondary} style={styles.heroIcon} />
                        </View>
                    </LinearGradient>
                </View>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Services Section */}
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionHeaderRow}>
                        <Text style={styles.sectionTitle}>Koleksi Layanan</Text>
                        <View style={styles.sectionDivider} />
                    </View>

                    {loading && services.length === 0 ? (
                        <ActivityIndicator color={COLORS.primary} size="large" />
                    ) : (
                        <View style={styles.servicesGrid}>
                            {services.length > 0 ? services.map((service, index) => (
                                <ServiceItem
                                    key={service.layanan_id || service.id}
                                    image={getServiceImage(service.nama_layanan)}
                                    label={service.nama_layanan}
                                    price={service.harga}
                                    index={index}
                                />
                            )) : (
                                <Text style={styles.emptyText}>Tidak ada layanan tersedia.</Text>
                            )}
                        </View>
                    )}
                </View>

                {/* Active Orders Section */}
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Aktivitas Pesanan</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Activity')}>
                            <Text style={styles.seeAllText}>Lihat Semua</Text>
                        </TouchableOpacity>
                    </View>

                    {loading && !activeOrder ? (
                        <View style={{ height: 100, justifyContent: 'center' }}><ActivityIndicator color={COLORS.primary} /></View>
                    ) : activeOrder ? (
                        <TouchableOpacity
                            style={styles.orderCard}
                            onPress={() => navigation.navigate('Activity')}
                        >
                            <View style={styles.orderCardHeader}>
                                <View>
                                    <Text style={styles.orderLabel}>Pesanan Aktif</Text>
                                    <Text style={styles.orderId}>#ORD-{activeOrder.pesanan_id || activeOrder.id}</Text>
                                </View>
                                <View style={[
                                    styles.statusBadge,
                                    { backgroundColor: activeOrder.status_pesanan === 'selesai' ? '#E8F5E9' : '#E3F2FD' }
                                ]}>
                                    <Text style={[
                                        styles.statusText,
                                        { color: activeOrder.status_pesanan === 'selesai' ? '#2E7D32' : '#1565C0' }
                                    ]}>
                                        {activeOrder.status_pesanan?.toUpperCase() || 'BARU'}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.orderDetailRow}>
                                <View style={styles.serviceInfo}>
                                    <Image
                                        source={{ uri: getServiceImage(activeOrder.layanan?.nama_layanan || '') }}
                                        style={styles.orderServiceImage}
                                    />
                                    <View>
                                        <Text style={styles.orderItemName}>{activeOrder.layanan?.nama_layanan || 'Layanan'}</Text>
                                        <Text style={styles.orderDate}>{activeOrder.tanggal_pesan}</Text>
                                    </View>
                                </View>
                                {activeOrder.pembayaran == null && (
                                    <View style={styles.unpaidBadge}>
                                        <Text style={styles.unpaidText}>Belum Bayar</Text>
                                    </View>
                                )}
                            </View>
                        </TouchableOpacity>
                    ) : (
                        <View style={styles.emptyCard}>
                            <MaterialIcon name="clipboard-text-outline" size={40} color="#CCC" />
                            <Text style={{ color: '#888', marginTop: 10 }}>Belum ada pesanan aktif.</Text>
                        </View>
                    )}
                </View>

                {/* Promo Section */}
                {isFirstOrder && (
                    <View style={styles.sectionContainer}>
                        <LinearGradient colors={[COLORS.secondary, '#BDA06D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.promoCard}>
                            <View style={styles.promoContent}>
                                <View style={{ flex: 1 }}>
                                    <View style={styles.promoBadgeContainer}>
                                        <Text style={styles.promoBadgeText}>PENAWARAN SPESIAL</Text>
                                    </View>
                                    <Text style={styles.promoTitle}>Potongan 20%</Text>
                                    <Text style={styles.promoSubtitle}>Khusus untuk pesanan pertama Anda.</Text>
                                </View>
                                <View style={styles.promoIconContainer}>
                                    <MaterialIcon name="ticket-percent-outline" size={40} color="#FFF" />
                                </View>
                            </View>
                        </LinearGradient>
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

// Luxury Service Item
const ServiceItem = ({ image, label, price, index }: { image: string; label: string; price: number, index: number }) => (
    <TouchableOpacity style={styles.serviceCard}>
        <ImageBackground
            source={{ uri: image }}
            style={styles.serviceImage}
            imageStyle={{ borderRadius: 12 }}
        >
            <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.85)']}
                style={styles.serviceGradient}
            >
                <Text style={styles.serviceLabel}>{label}</Text>
                {/* <Text style={styles.servicePrice}>Mulai Rp {price}</Text> */}
                <View style={styles.bookButton}>
                    <Text style={styles.bookButtonText}>PESAN</Text>
                </View>
            </LinearGradient>
        </ImageBackground>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingTop: 50,
        paddingHorizontal: 25,
        paddingBottom: 40,
        borderBottomLeftRadius: 35,
        borderBottomRightRadius: 35,
        elevation: 10,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    headerLogo: {
        width: 120, // Adjust based on your logo aspect ratio
        height: 40,
    },
    appName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.white,
        marginLeft: 10,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconButton: {
        marginRight: 15,
        padding: 5,
    },
    profileImage: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: COLORS.secondary,
    },
    welcomeContainer: {
        marginBottom: 25,
    },
    welcomeLabel: {
        color: '#E0E0E0',
        fontSize: 14,
        letterSpacing: 1,
    },
    welcomeName: {
        color: COLORS.white,
        fontSize: 24,
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    heroCard: {
        borderRadius: 15,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#444',
    },
    heroGradient: {
        padding: 20,
    },
    heroContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    heroTextContainer: {
        flex: 1,
    },
    heroTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.secondary,
        marginBottom: 5,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    heroSubtitle: {
        fontSize: 12,
        color: '#E0E0E0',
        marginBottom: 15,
    },
    heroButton: {
        backgroundColor: COLORS.secondary,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 5,
        alignSelf: 'flex-start',
    },
    heroButtonText: {
        color: '#000',
        fontWeight: '900',
        fontSize: 10,
        letterSpacing: 1,
    },
    heroIcon: {
        opacity: 0.2,
        transform: [{ rotate: '-15deg' }]
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
        marginTop: 10,
    },
    sectionContainer: {
        marginBottom: 30,
    },
    sectionHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.primary,
        letterSpacing: 0.5,
    },
    sectionDivider: {
        flex: 1,
        height: 1,
        backgroundColor: '#DDD',
        marginLeft: 15,
    },
    seeAllText: {
        color: COLORS.primary,
        fontSize: 14,
        fontWeight: '600',
    },
    servicesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    serviceCard: {
        width: (width - 50) / 2, // 2 items per row
        height: 220,
        marginBottom: 20,
        borderRadius: 12,
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#EEE',
    },
    serviceImage: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    serviceGradient: {
        padding: 15,
        height: '50%',
        justifyContent: 'flex-end',
    },
    serviceLabel: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    bookButton: {
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: COLORS.secondary,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    bookButtonText: {
        color: COLORS.secondary,
        fontSize: 10,
        fontWeight: 'bold',
    },
    orderCard: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 20,
        elevation: 4,
        borderLeftWidth: 5,
        borderLeftColor: COLORS.secondary,
    },
    orderCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    orderLabel: {
        fontSize: 10,
        color: '#888',
        textTransform: 'uppercase',
        marginBottom: 2,
    },
    orderId: {
        fontWeight: 'bold',
        color: COLORS.primary,
        fontSize: 18,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    orderDetailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    serviceInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    orderServiceImage: {
        width: 40,
        height: 40,
        borderRadius: 8,
        marginRight: 12,
        backgroundColor: '#EEE'
    },
    orderItemName: {
        color: '#333',
        fontSize: 14,
        fontWeight: '600',
    },
    orderDate: {
        color: '#999',
        fontSize: 12,
    },
    unpaidBadge: {
        backgroundColor: '#FFEBEE',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    unpaidText: {
        color: '#D32F2F',
        fontSize: 10,
        fontWeight: 'bold',
    },
    emptyCard: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 30,
        alignItems: 'center',
        borderStyle: 'dashed',
        borderWidth: 2,
        borderColor: '#EEE',
    },
    emptyText: {
        color: '#999',
        fontStyle: 'italic',
        width: '100%',
        textAlign: 'center',
    },
    promoCard: {
        borderRadius: 15,
        elevation: 8,
    },
    promoContent: {
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    promoBadgeContainer: {
        backgroundColor: 'rgba(0,0,0,0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        alignSelf: 'flex-start',
        marginBottom: 8,
    },
    promoBadgeText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    promoTitle: {
        color: COLORS.primary, // Navy text on Gold background for luxury contrast
        fontWeight: '900',
        fontSize: 24,
    },
    promoSubtitle: {
        color: COLORS.primary,
        fontSize: 14,
        opacity: 0.8,
    },
    promoIconContainer: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        padding: 10,
        borderRadius: 50,
    }
});

export default HomeScreen;
