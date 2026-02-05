import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, RefreshControl, StatusBar, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { ipAddress } from '../IpPublic';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Luxury Theme Colors
const COLORS = {
    primary: '#1A237E', // Deep Navy
    secondary: '#D4AF37', // Gold
    background: '#FAFAFA',
    text: '#333333',
    white: '#FFFFFF',
    cardBg: '#FFFFFF',
    border: '#E0E0E0',
    success: '#4CAF50',
    warning: '#FFC107',
};

const ActivityScreen = ({ navigation }) => {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchOrders = async () => {
        try {
            const response = await fetch(`${ipAddress}/pesanan`);
            const json = await response.json();
            if (response.ok) {
                const userDataStr = await AsyncStorage.getItem('userData');
                let filteredData = json.data;

                if (userDataStr) {
                    const userData = JSON.parse(userDataStr);
                    const pelangganId = userData.pelanggan?.pelanggan_id || userData.pelanggan?.id;
                    if (pelangganId) {
                        filteredData = json.data.filter((item: any) => item.pelanggan_id == pelangganId);
                    }
                }
                // Sort by ID descending (newest first)
                filteredData.sort((a, b) => (b.pesanan_id || b.id) - (a.pesanan_id || a.id));
                setOrders(filteredData);
            } else {
                console.log("Failed to fetch orders");
            }
        } catch (error) {
            console.log('Error fetching orders:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchOrders();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchOrders();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'selesai': return '#E8F5E9'; // Light Green
            case 'lunas': return '#E8F5E9';
            case 'batal': return '#FFEBEE'; // Light Red
            default: return '#FFF3E0'; // Light Orange
        }
    };

    const getStatusTextColor = (status: string) => {
        switch (status) {
            case 'selesai': return '#2E7D32';
            case 'lunas': return '#2E7D32';
            case 'batal': return '#C62828';
            default: return '#EF6C00';
        }
    };

    const renderItem = ({ item }) => {
        const isPaid = item.pembayaran != null;

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <View style={styles.iconBox}>
                            <MaterialIcon name="tshirt-crew" size={20} color={COLORS.primary} />
                        </View>
                        <View>
                            <Text style={styles.orderId}>Order #{item.pesanan_id || item.id}</Text>
                            <Text style={styles.date}>{item.tanggal_pesan}</Text>
                        </View>
                    </View>
                    <View style={[
                        styles.statusBadge,
                        { backgroundColor: getStatusColor(item.status_pesanan) }
                    ]}>
                        <Text style={[
                            styles.statusText,
                            { color: getStatusTextColor(item.status_pesanan) }
                        ]}>
                            {item.status_pesanan?.toUpperCase()}
                        </Text>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.cardBody}>
                    <Text style={styles.serviceName}>{item.layanan?.nama_layanan || 'Deskripsi Layanan'}</Text>
                    {item.catatan && (
                        <View style={styles.noteContainer}>
                            <MaterialIcon name="note-text-outline" size={14} color="#888" style={{ marginRight: 5 }} />
                            <Text style={styles.notes}>"{item.catatan}"</Text>
                        </View>
                    )}
                </View>

                <View style={styles.cardFooter}>
                    <Text style={styles.price}>Rp {item.layanan?.harga ? item.layanan.harga.toLocaleString() : '0'}</Text>

                    {isPaid ? (
                        <View style={styles.paidBadge}>
                            <MaterialIcon name="check-circle" size={16} color={COLORS.success} />
                            <Text style={styles.paidText}>LUNAS</Text>
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={styles.payButton}
                            onPress={() => navigation.navigate('Payment', { pesanan: item })}
                        >
                            <Text style={styles.payButtonText}>Bayar Sekarang</Text>
                            <MaterialIcon name="arrow-right" size={16} color={COLORS.secondary} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>Riwayat Pesanan</Text>
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={orders}
                    renderItem={renderItem}
                    keyExtractor={(item) => (item.pesanan_id || item.id).toString()}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} tintColor={COLORS.primary} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <MaterialIcon name="clipboard-text-off-outline" size={60} color="#CCC" />
                            <Text style={styles.emptyText}>Belum ada riwayat pesanan.</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        backgroundColor: COLORS.primary,
        paddingVertical: 15,
        paddingHorizontal: 20,
        elevation: 4,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.white,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 20,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 15,
        marginBottom: 15,
        padding: 15,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    iconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#F0F0F0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    orderId: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    date: {
        fontSize: 11,
        color: '#888',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: '#F0F0F0',
        marginVertical: 10,
    },
    cardBody: {
        marginBottom: 10,
    },
    serviceName: {
        color: '#333',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 5,
    },
    noteContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9F9F9',
        padding: 8,
        borderRadius: 8,
    },
    notes: {
        color: '#666',
        fontStyle: 'italic',
        fontSize: 12,
        flex: 1,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
    },
    price: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    payButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primary,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },
    payButtonText: {
        color: COLORS.secondary,
        fontWeight: 'bold',
        fontSize: 12,
        marginRight: 5,
    },
    paidBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E8F5E9',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#C8E6C9',
    },
    paidText: {
        color: COLORS.success,
        fontWeight: 'bold',
        fontSize: 12,
        marginLeft: 5,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 80,
    },
    emptyText: {
        color: '#999',
        textAlign: 'center',
        marginTop: 15,
        fontSize: 14,
    }
});

export default ActivityScreen;
