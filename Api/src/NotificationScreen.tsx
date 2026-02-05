import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, StatusBar } from 'react-native';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

// Luxury Theme Colors
const COLORS = {
    primary: '#1A237E', // Deep Navy
    secondary: '#D4AF37', // Gold
    background: '#FAFAFA',
    text: '#333333',
    white: '#FFFFFF',
    cardBg: '#FFFFFF',
    danger: '#D32F2F',
};

const NotificationScreen = ({ navigation }) => {
    const [notifications, setNotifications] = useState<any[]>([]);

    const fetchNotifications = async () => {
        try {
            const notifStr = await AsyncStorage.getItem('notifications');
            if (notifStr) {
                let notifs = JSON.parse(notifStr);
                notifs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                setNotifications(notifs);
            }
        } catch (error) {
            console.log("Error loading notifications:", error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchNotifications();
        }, [])
    );

    const clearAll = async () => {
        Alert.alert(
            'Hapus Semua',
            'Apakah Anda yakin ingin menghapus semua notifikasi?',
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Hapus',
                    onPress: async () => {
                        await AsyncStorage.removeItem('notifications');
                        setNotifications([]);
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }) => (
        <View style={[styles.card, !item.read && styles.unreadCard]}>
            <View style={styles.iconContainer}>
                <View style={[styles.iconCircle, !item.read && { backgroundColor: COLORS.secondary }]}>
                    <MaterialIcon name="bell-ring-outline" size={20} color={!item.read ? COLORS.primary : "#888"} />
                </View>
            </View>
            <View style={styles.textContainer}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.message}>{item.message}</Text>
                <Text style={styles.date}>{new Date(item.date).toLocaleString()}</Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialIcon name="arrow-left" size={24} color={COLORS.secondary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifikasi</Text>
                {notifications.length > 0 && (
                    <TouchableOpacity onPress={clearAll} style={styles.clearButton}>
                        <MaterialIcon name="trash-can-outline" size={24} color={COLORS.danger} />
                    </TouchableOpacity>
                )}
            </View>

            <FlatList
                data={notifications}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconBox}>
                            <MaterialIcon name="bell-off-outline" size={50} color="#CCC" />
                        </View>
                        <Text style={styles.emptyText}>Belum ada notifikasi</Text>
                    </View>
                }
            />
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
        padding: 20,
        backgroundColor: COLORS.cardBg,
        elevation: 2,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.primary,
        flex: 1,
        textAlign: 'center',
        marginRight: 20,
    },
    clearButton: {
        padding: 5,
    },
    listContent: {
        padding: 20,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 15,
        padding: 15,
        marginBottom: 15,
        flexDirection: 'row',
        alignItems: 'flex-start',
        elevation: 1,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    unreadCard: {
        backgroundColor: '#FFFDE7', // Light gold tint
        borderColor: COLORS.secondary,
        elevation: 3,
    },
    iconContainer: {
        marginRight: 15,
        paddingTop: 2,
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 5,
    },
    message: {
        fontSize: 14,
        color: '#555',
        lineHeight: 20,
        marginBottom: 8,
    },
    date: {
        fontSize: 11,
        color: '#999',
        alignSelf: 'flex-end',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 100,
    },
    emptyIconBox: {
        width: 100,
        height: 100,
        backgroundColor: '#F0F0F0',
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
    },
    emptyText: {
        color: '#888',
        fontSize: 16,
    }
});

export default NotificationScreen;
