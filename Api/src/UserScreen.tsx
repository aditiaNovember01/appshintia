import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Alert, Dimensions, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';

// Luxury Theme Colors
const COLORS = {
    primary: '#1A237E', // Deep Navy
    secondary: '#D4AF37', // Gold
    background: '#FAFAFA',
    text: '#333333',
    white: '#FFFFFF',
    cardBg: '#FFFFFF',
    divider: '#E0E0E0'
};

type UserScreenProps = {
    onLogout: () => void;
    navigation: any;
};

const UserScreen = ({ onLogout, navigation }: UserScreenProps) => {
    const [userData, setUserData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        try {
            const jsonValue = await AsyncStorage.getItem('userData');
            if (jsonValue != null) {
                setUserData(JSON.parse(jsonValue));
            }
        } catch (e) {
            console.error("Failed to load user data", e);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const getDisplayName = () => {
        if (!userData) return 'Pengguna';
        return userData.pelanggan?.nama_pelanggan || userData.username || 'Pengguna';
    };

    const renderInfoRow = (icon: string, label: string, value: string) => (
        <View style={styles.infoRow}>
            <View style={styles.iconContainer}>
                <MaterialIcon name={icon} size={20} color={COLORS.secondary} />
            </View>
            <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value || '-'}</Text>
            </View>
        </View>
    );

    const renderMenuItem = (icon: string, label: string, onPress: () => void, textStyle?: any) => (
        <TouchableOpacity style={styles.menuItem} onPress={onPress}>
            <View style={[styles.menuIconBox, { backgroundColor: textStyle?.color ? 'rgba(255, 107, 107, 0.1)' : '#F5F5F5' }]}>
                <MaterialIcon name={icon} size={22} color={textStyle?.color || COLORS.primary} />
            </View>
            <Text style={[styles.menuText, textStyle]}>{label}</Text>
            <MaterialIcon name="chevron-right" size={24} color="#B0B0B0" style={{ marginLeft: 'auto' }} />
        </TouchableOpacity>
    );

    const handleLogout = () => {
        Alert.alert(
            "Konfirmasi Logout",
            "Apakah Anda yakin ingin keluar dari aplikasi?",
            [
                { text: "Batal", style: "cancel" },
                {
                    text: "Logout",
                    onPress: async () => {
                        await AsyncStorage.clear(); // Clear all data on logout
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Login' }],
                        });
                    },
                    style: 'destructive'
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Header Profile */}
                <LinearGradient colors={[COLORS.primary, '#000051']} style={styles.header}>
                    <View style={styles.profileHeader}>
                        <View style={styles.avatarContainer}>
                            <Image
                                source={{ uri: `https://ui-avatars.com/api/?name=${getDisplayName()}&background=D4AF37&color=1A237E&size=128` }}
                                style={styles.avatar}
                            />
                            <TouchableOpacity style={styles.editAvatarBadge}>
                                <MaterialIcon name="pencil" size={14} color={COLORS.primary} />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.nameText}>{getDisplayName()}</Text>
                        <Text style={styles.usernameText}>@{userData?.username || 'username'}</Text>

                        <View style={styles.memberBadge}>
                            <MaterialIcon name="crown" size={16} color={COLORS.secondary} style={{ marginRight: 5 }} />
                            <Text style={styles.memberText}>Premium Member</Text>
                        </View>
                    </View>
                </LinearGradient>

                <View style={styles.content}>
                    {/* Personal Info */}
                    <Text style={styles.sectionTitle}>Informasi Pribadi</Text>
                    <View style={styles.card}>
                        {renderInfoRow('email-outline', 'Email', userData?.email)}
                        <View style={styles.divider} />
                        {renderInfoRow('cellphone', 'Nomor HP', userData?.pelanggan?.no_hp)}
                        <View style={styles.divider} />
                        {renderInfoRow('map-marker-outline', 'Alamat', userData?.pelanggan?.alamat)}
                    </View>

                    {/* Account Settings */}
                    <Text style={styles.sectionTitle}>Pengaturan Akun</Text>
                    <View style={styles.card}>
                        {renderMenuItem('account-edit-outline', 'Edit Profil', () => Alert.alert('Info', 'Fitur Edit Profil akan segera hadir!'))}
                        <View style={styles.divider} />
                        {renderMenuItem('lock-reset', 'Ganti Password', () => Alert.alert('Info', 'Fitur Ganti Password akan segera hadir!'))}
                    </View>

                    {/* Other Menu */}
                    <Text style={styles.sectionTitle}>Lainnya</Text>
                    <View style={styles.card}>
                        {renderMenuItem('help-circle-outline', 'Pusat Bantuan', () => Alert.alert('Info', 'Hubungi admin untuk bantuan.'))}
                        <View style={styles.divider} />
                        {renderMenuItem('information-outline', 'Tentang Aplikasi', () => Alert.alert('Jahit Online', 'Luxury Version 2.0\nDeveloped by Tim Deepmind'))}
                    </View>

                    {/* Logout */}
                    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                        <MaterialIcon name="logout" size={20} color="#FF5252" style={{ marginRight: 10 }} />
                        <Text style={styles.logoutText}>Keluar Akun</Text>
                    </TouchableOpacity>

                    <Text style={styles.versionText}>App Version 2.0.0 (Luxury Edition)</Text>
                </View>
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
        paddingTop: 50,
        paddingBottom: 40,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        alignItems: 'center',
        elevation: 8,
    },
    profileHeader: {
        alignItems: 'center',
    },
    avatarContainer: {
        marginBottom: 15,
        position: 'relative',
        elevation: 10,
        shadowColor: '#000',
        shadowOpacity: 0.5,
        shadowRadius: 10,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 3,
        borderColor: COLORS.secondary,
    },
    editAvatarBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: COLORS.secondary,
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFF',
    },
    nameText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 2,
        letterSpacing: 0.5,
    },
    usernameText: {
        fontSize: 14,
        color: '#D0D0D0',
        marginBottom: 10,
    },
    memberBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(212, 175, 55, 0.2)',
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.secondary,
    },
    memberText: {
        color: COLORS.secondary,
        fontWeight: 'bold',
        fontSize: 12,
    },
    content: {
        padding: 20,
        marginTop: -10,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 10,
        marginTop: 15,
        marginLeft: 5,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 15,
        paddingVertical: 5,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    infoContent: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 11,
        color: '#888',
        marginBottom: 2,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    infoValue: {
        fontSize: 15,
        color: '#333',
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: '#F0F0F0',
        marginLeft: 66,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
    },
    menuIconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    menuText: {
        fontSize: 16,
        color: '#333',
    },
    logoutButton: {
        flexDirection: 'row',
        backgroundColor: '#FFEBEE',
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 25,
        borderWidth: 1,
        borderColor: '#FFCDD2',
    },
    logoutText: {
        color: '#D32F2F',
        fontWeight: 'bold',
        fontSize: 16,
    },
    versionText: {
        textAlign: 'center',
        color: '#CCC',
        marginTop: 20,
        fontSize: 12,
    }
});

export default UserScreen;
