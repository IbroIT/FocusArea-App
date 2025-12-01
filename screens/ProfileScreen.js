import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Animated,
  Easing,
  Dimensions,
  Image,
  Switch,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from '../utils/theme';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function ProfileScreen({ navigation }) {
  const [userData, setUserData] = useState({
    name: 'Alex Johnson',
    email: 'alex.johnson@example.com',
    goals: 'Increase productivity by 30%, Learn new skills daily',
    habits: 'Morning routine, Daily planning, Evening review',
    energy: 'High in morning, Low after lunch',
    procrastinationReasons: 'Overwhelmed, Distractions, Perfectionism',
    preferences: 'Dark mode, 25-min focus sessions, Daily reminders',
    joinedDate: '2024-01-15',
    streakDays: 24,
    level: 5,
    xp: 1250,
    nextLevelXp: 2000,
    avatar: null,
  });

  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: true,
    focusReminders: true,
    weeklyReports: true,
    aiSuggestions: true,
    autoFocusMode: false,
  });

  // Анимационные значения
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadUserData();
    startAnimations();
  }, []);

  useEffect(() => {
    // Анимация прогресса уровня
    const progress = (userData.xp / userData.nextLevelXp) * 100;
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 1500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [userData.xp, userData.nextLevelXp]);

  const startAnimations = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const loadUserData = async () => {
    try {
      const data = await AsyncStorage.getItem('userData');
      if (data) {
        setUserData(prev => ({ ...prev, ...JSON.parse(data) }));
      }
      
      const savedSettings = await AsyncStorage.getItem('userSettings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const saveSettings = async (newSettings) => {
    try {
      setSettings(newSettings);
      await AsyncStorage.setItem('userSettings', JSON.stringify(newSettings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Sorry, we need camera roll permissions to change avatar.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        const newUserData = { ...userData, avatar: result.assets[0].uri };
        setUserData(newUserData);
        await AsyncStorage.setItem('userData', JSON.stringify(newUserData));
      }
    } catch (error) {
      console.error('Error picking image:', error);
    }
  };

  const resetOnboarding = async () => {
    Alert.alert(
      'Reset Setup',
      'Are you sure you want to reset your setup? All your preferences will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.multiRemove(['userData', 'userSettings', 'tasks', 'focusSessions']);
            navigation.replace('Onboarding');
          }
        },
      ]
    );
  };

  const toggleSetting = (key) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    saveSettings(newSettings);
  };

  const stats = [
    { label: 'Current Streak', value: userData.streakDays, unit: 'days', icon: 'fire', color: '#FF9800' },
    { label: 'Level', value: userData.level, unit: '', icon: 'star', color: '#FFD700' },
    { label: 'Focus Sessions', value: 42, unit: '', icon: 'target', color: '#4CAF50' },
    { label: 'Tasks Completed', value: userData.completedTasks || 128, unit: '', icon: 'check-circle', color: '#2196F3' },
  ];

  const renderStatCard = (stat, index) => (
    <Animated.View
      key={stat.label}
      style={[
        styles.statCard,
        {
          opacity: fadeAnim,
          transform: [
            { translateY: slideAnim },
            { scale: scaleAnim }
          ]
        }
      ]}
    >
      <LinearGradient
        colors={[`${stat.color}20`, `${stat.color}10`]}
        style={styles.statGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Icon name={stat.icon} size={28} color={stat.color} style={styles.statIcon} />
        <Text style={styles.statValue}>{stat.value}{stat.unit}</Text>
        <Text style={styles.statLabel}>{stat.label}</Text>
      </LinearGradient>
    </Animated.View>
  );

  const renderSettingItem = (label, key, description = '') => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingLabel}>{label}</Text>
        {description ? <Text style={styles.settingDescription}>{description}</Text> : null}
      </View>
      <Switch
        value={settings[key]}
        onValueChange={() => toggleSetting(key)}
        trackColor={{ false: '#767577', true: '#8A2BE2' }}
        thumbColor={settings[key] ? '#FFF' : '#f4f3f4'}
      />
    </View>
  );

  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Header */}
      <Animated.View 
        style={[
          styles.header,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <LinearGradient
          colors={['#0A0A0A', '#1A1A1A']}
          style={styles.gradientHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Icon name="arrow-left" size={24} color={theme.textWhite} />
            </TouchableOpacity>
            <View style={styles.headerLeft}>
              <TouchableOpacity 
                style={styles.avatarContainer}
                onPress={pickImage}
              >
                {userData.avatar ? (
                  <Image source={{ uri: userData.avatar }} style={styles.avatarImage} />
                ) : (
                  <LinearGradient
                    colors={['#8A2BE2', '#4B0082']}
                    style={styles.avatarGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={styles.avatarText}>
                      {userData.name?.charAt(0) || 'U'}
                    </Text>
                  </LinearGradient>
                )}
                <View style={styles.editAvatarBadge}>
                  <Icon name="pencil" size={12} color={theme.textWhite} />
                </View>
              </TouchableOpacity>
              
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{userData.name}</Text>
                <Text style={styles.userEmail}>{userData.email}</Text>
                <Text style={styles.userJoined}>
                  Joined {new Date(userData.joinedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </Text>
              </View>
            </View>
          </View>

          {/* Level Progress */}
          <View style={styles.levelContainer}>
            <View style={styles.levelHeader}>
              <Text style={styles.levelTitle}>Level {userData.level}</Text>
              <Text style={styles.levelXp}>{userData.xp}/{userData.nextLevelXp} XP</Text>
            </View>
            <View style={styles.progressBar}>
              <Animated.View 
                style={[
                  styles.progressFill,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 100],
                      outputRange: ['0%', '100%']
                    })
                  }
                ]} 
              />
            </View>
            <Text style={styles.levelSubtitle}>
              {userData.nextLevelXp - userData.xp} XP to next level
            </Text>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {stats.map(renderStatCard)}
      </View>

      {/* Personal Info Section */}
      <Animated.View 
        style={[
          styles.sectionCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <LinearGradient
          colors={['#1E1E1E', '#2D2D2D']}
          style={styles.sectionGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <Icon name="target" size={16} color="#8A2BE2" />
              <Text style={styles.infoLabelText}> Goals</Text>
            </View>
            <Text style={styles.infoValue}>{userData.goals}</Text>
          </View>
          
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <Icon name="pencil" size={16} color="#8A2BE2" />
              <Text style={styles.infoLabelText}> Habits</Text>
            </View>
            <Text style={styles.infoValue}>{userData.habits}</Text>
          </View>
          
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <Icon name="lightning-bolt" size={16} color="#8A2BE2" />
              <Text style={styles.infoLabelText}> Energy Patterns</Text>
            </View>
            <Text style={styles.infoValue}>{userData.energy}</Text>
          </View>
          
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <Icon name="clock" size={16} color="#8A2BE2" />
              <Text style={styles.infoLabelText}> Procrastination Reasons</Text>
            </View>
            <Text style={styles.infoValue}>{userData.procrastinationReasons}</Text>
          </View>
          
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <Icon name="cog" size={16} color="#8A2BE2" />
              <Text style={styles.infoLabelText}> Preferences</Text>
            </View>
            <Text style={styles.infoValue}>{userData.preferences}</Text>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Settings Section */}
      <Animated.View 
        style={[
          styles.sectionCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <LinearGradient
          colors={['#1E1E1E', '#2D2D2D']}
          style={styles.sectionGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.sectionTitle}>Settings</Text>
          
          {renderSettingItem('Push Notifications', 'notifications', 'Get notified about tasks and sessions')}
          {renderSettingItem('Dark Mode', 'darkMode', 'Use dark theme across the app')}
          {renderSettingItem('Focus Reminders', 'focusReminders', 'Remind to take breaks during focus sessions')}
          {renderSettingItem('Weekly Reports', 'weeklyReports', 'Receive weekly productivity reports')}
          {renderSettingItem('AI Suggestions', 'aiSuggestions', 'Get personalized productivity tips from AI')}
          {renderSettingItem('Auto Focus Mode', 'autoFocusMode', 'Automatically start focus sessions at optimal times')}
        </LinearGradient>
      </Animated.View>

      {/* Actions Section */}
      <Animated.View 
        style={[
          styles.sectionCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <LinearGradient
          colors={['#1E1E1E', '#2D2D2D']}
          style={styles.sectionGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.sectionTitle}>Account Actions</Text>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <View style={styles.actionButtonContent}>
              <Icon name="pencil" size={16} color={theme.textWhite} />
              <Text style={styles.actionButtonText}> Edit Profile</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionButtonContent}>
              <Icon name="export" size={16} color={theme.textWhite} />
              <Text style={styles.actionButtonText}> Export Data</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionButtonContent}>
              <Icon name="sync" size={16} color={theme.textWhite} />
              <Text style={styles.actionButtonText}> Sync Settings</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, styles.dangerButton]}
            onPress={resetOnboarding}
          >
            <View style={styles.actionButtonContent}>
              <Icon name="refresh" size={16} color="#F44336" />
              <Text style={[styles.actionButtonText, styles.dangerButtonText]}> Reset Setup</Text>
            </View>
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>

      {/* Achievement Badges */}
      <Animated.View 
        style={[
          styles.sectionCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <LinearGradient
          colors={['#1E1E1E', '#2D2D2D']}
          style={styles.sectionGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.badgesHeader}>
            <Text style={styles.sectionTitle}>Achievements</Text>
            <Text style={styles.badgesCount}>4/12</Text>
          </View>
          
          <View style={styles.badgesGrid}>
            {[
              { icon: 'fire', label: '7-Day Streak', color: '#FF9800', earned: true },
              { icon: 'rocket', label: 'Fast Starter', color: '#8A2BE2', earned: true },
              { icon: 'target', label: 'Focus Master', color: '#4CAF50', earned: true },
              { icon: 'chart-line', label: 'Analyst', color: '#2196F3', earned: true },
              { icon: 'trophy', label: 'Task Champion', color: '#FFD700', earned: false },
              { icon: 'lightbulb', label: 'AI Helper', color: '#00BCD4', earned: false },
            ].map((badge, index) => (
              <View key={index} style={styles.badgeContainer}>
                <View 
                  style={[
                    styles.badge,
                    { backgroundColor: badge.earned ? `${badge.color}20` : 'rgba(255,255,255,0.05)' }
                  ]}
                >
                  <Icon 
                    name={badge.icon} 
                    size={30} 
                    color={badge.earned ? badge.color : '#666'} 
                  />
                </View>
                <Text style={[
                  styles.badgeLabel,
                  { color: badge.earned ? '#FFF' : '#666' }
                ]}>
                  {badge.label}
                </Text>
              </View>
            ))}
          </View>
        </LinearGradient>
      </Animated.View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.primary,
    height: Dimensions.get('window').height,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  header: {
    width: '100%',
  },
  gradientHeader: {
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  backButton: {
    padding: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 20,
  },
  avatarGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8A2BE2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: theme.textWhite,
  },
  editAvatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#8A2BE2',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.primary,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 14,
    color: theme.textSecondary,
    marginBottom: 5,
  },
  userJoined: {
    fontSize: 12,
    color: '#666',
  },
  levelContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 20,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  levelTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.textWhite,
  },
  levelXp: {
    fontSize: 14,
    color: theme.textSecondary,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#8A2BE2',
    borderRadius: 4,
  },
  levelSubtitle: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  statCard: {
    width: '48%',
    height: 120,
    marginBottom: 15,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  statGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
  },
  statIcon: {
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  sectionCard: {
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  sectionGradient: {
    padding: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 20,
  },
  infoItem: {
    marginBottom: 20,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8A2BE2',
    marginBottom: 5,
  },
  infoLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  infoLabelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8A2BE2',
  },
  infoValue: {
    fontSize: 15,
    color: theme.textLight,
    lineHeight: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 12,
    borderRadius: 10,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingInfo: {
    flex: 1,
    marginRight: 15,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.textWhite,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: theme.textSecondary,
    lineHeight: 16,
  },
  actionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 16,
    color: theme.textWhite,
    fontWeight: '600',
  },
  dangerButton: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
    borderColor: 'rgba(244, 67, 54, 0.3)',
  },
  dangerButtonText: {
    color: '#F44336',
  },
  badgesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  badgesCount: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: '600',
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  badgeContainer: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 20,
  },
  badge: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  badgeIcon: {
    // Icon size is set in component
  },
  badgeLabel: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  bottomSpacer: {
    height: 40,
  },
});