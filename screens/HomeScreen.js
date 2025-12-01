import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Animated,
  Dimensions,
  Easing
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { analyzeMood } from '../services/aiService';
import { theme } from '../utils/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [mood, setMood] = useState('');
  const [energy, setEnergy] = useState('');
  const [focus, setFocus] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [tasks, setTasks] = useState([]);
  const [progress, setProgress] = useState(65);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Анимационные значения
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];
  const pulseAnim = useState(new Animated.Value(1))[0];
  const progressAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    loadData();
    startAnimations();
  }, []);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 1000,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress]);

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
    ]).start();
  };

  const pulseAnimation = () => {
    Animated.sequence([
      Animated.timing(pulseAnim, {
        toValue: 1.1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const loadData = async () => {
    const storedTasks = await AsyncStorage.getItem('tasks');
    if (storedTasks) {
      setTasks(JSON.parse(storedTasks));
    }
  };

  const handleCheckIn = async () => {
    pulseAnimation();
    setIsAnalyzing(true);
    
    // Анимация загрузки
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.8,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
      { iterations: 3 }
    ).start();

    const rec = await analyzeMood({ mood, energy, focus });
    setRecommendation(rec);
    setIsAnalyzing(false);
    Animated.spring(pulseAnim, {
      toValue: 1,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  const upcomingTasks = tasks.filter(t => !t.completed).slice(0, 3);

  const moodOptions = [
    { emoji: '😊', label: 'Happy', color: '#4CAF50' },
    { emoji: '😐', label: 'Neutral', color: '#FF9800' },
    { emoji: '😔', label: 'Sad', color: '#2196F3' },
    { emoji: '😤', label: 'Stressed', color: '#F44336' },
  ];

  const energyOptions = [
    { level: 'Low', icon: 'battery-low', color: '#F44336' },
    { level: 'Medium', icon: 'battery-medium', color: '#FF9800' },
    { level: 'High', icon: 'battery-high', color: '#4CAF50' },
  ];

  const focusOptions = [
    { level: 'Low', icon: 'eye-outline', color: '#F44336' },
    { level: 'Medium', icon: 'eye', color: '#FF9800' },
    { level: 'High', icon: 'eye-plus', color: '#4CAF50' },
  ];

  const quickActions = [
    { icon: 'timer', label: 'Focus', screen: 'Focus', color: '#8A2BE2' },
    { icon: 'check-circle', label: 'Tasks', screen: 'Tasks', color: '#00FA9A' },
    { icon: 'robot', label: 'AI Chat', screen: 'Chat', color: '#2196F3' },
    { icon: 'chart-line', label: 'Analytics', screen: 'Analytics', color: '#FF9800' },
  ];

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      bounces={true}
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
              <View>
                <Text style={styles.greeting}>Good Morning, User!</Text>
                <Text style={styles.date}>{new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric' 
                })}</Text>
              </View>
              <TouchableOpacity 
                style={styles.profileButton}
                onPress={() => navigation.navigate('Profile')}
              >
                <Icon name="account" size={40} color="#8A2BE2" />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Daily Check-In Card */}
        <Animated.View 
          style={[
            styles.card,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.cardHeader}>
            <Icon name="brain" size={24} color="#8A2BE2" />
            <Text style={styles.cardTitle}>Daily Check-In</Text>
            <View style={styles.pulseDot} />
          </View>

          <Text style={styles.sectionLabel}>How are you feeling today?</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalOptions}
          >
            {moodOptions.map((option) => (
              <TouchableOpacity
                key={option.label}
                style={[
                  styles.optionButton,
                  mood === option.emoji && styles.selectedOption,
                  { borderColor: option.color }
                ]}
                onPress={() => setMood(option.emoji)}
              >
                <Text style={styles.emoji}>{option.emoji}</Text>
                <Text style={styles.optionLabel}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.sectionLabel}>Energy Level</Text>
          <View style={styles.optionsContainer}>
            {energyOptions.map((option) => (
              <TouchableOpacity
                key={option.level}
                style={[
                  styles.optionButton,
                  energy === option.level && styles.selectedOption,
                  { borderColor: option.color }
                ]}
                onPress={() => setEnergy(option.level)}
              >
                <Icon name={option.icon} size={28} color={option.color} />
                <Text style={styles.optionLabel}>{option.level}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionLabel}>Focus Level</Text>
          <View style={styles.optionsContainer}>
            {focusOptions.map((option) => (
              <TouchableOpacity
                key={option.level}
                style={[
                  styles.optionButton,
                  focus === option.level && styles.selectedOption,
                  { borderColor: option.color }
                ]}
                onPress={() => setFocus(option.level)}
              >
                <Icon name={option.icon} size={28} color={option.color} />
                <Text style={styles.optionLabel}>{option.level}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              style={[
                styles.analyzeButton,
                isAnalyzing && styles.analyzingButton
              ]}
              onPress={handleCheckIn}
              disabled={isAnalyzing}
            >
              <LinearGradient
                colors={isAnalyzing ? ['#666', '#888'] : ['#8A2BE2', '#4B0082']}
                style={styles.gradientButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {isAnalyzing ? (
                  <View style={styles.buttonContent}>
                    <Icon name="timer-sand" size={20} color="#FFF" />
                    <Text style={styles.analyzeButtonText}>Analyzing...</Text>
                  </View>
                ) : (
                  <View style={styles.buttonContent}>
                    <Icon name="chart-bar" size={20} color="#FFF" />
                    <Text style={styles.analyzeButtonText}>Get AI Advice</Text>
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>

        {/* Recommendation Card */}
        {recommendation && (
          <Animated.View 
            style={[
              styles.card,
              styles.recommendationCard,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <View style={styles.cardHeader}>
              <Icon name="lightbulb" size={24} color="#FFD700" />
              <Text style={styles.cardTitle}>AI Recommendation</Text>
            </View>
            <Text style={styles.recommendationText}>{recommendation}</Text>
          </Animated.View>
        )}

        {/* Progress Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Icon name="clock" size={24} color="#00FA9A" />
            <Text style={styles.cardTitle}>Today's Progress</Text>
          </View>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>{progress}% Complete</Text>
              <Text style={styles.progressSubLabel}>Daily Goals</Text>
            </View>
            
            <View style={styles.progressBarBackground}>
              <Animated.View 
                style={[
                  styles.progressBarFill,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 100],
                      outputRange: ['0%', '100%']
                    })
                  }
                ]}
              />
            </View>
            
            <View style={styles.progressStats}>
              <View style={styles.statItem}>
                <Icon name="check-circle" size={20} color="#00FA9A" />
                <Text style={styles.statText}>5/8 Tasks</Text>
              </View>
              <View style={styles.statItem}>
                <Icon name="timer" size={20} color="#8A2BE2" />
                <Text style={styles.statText}>45min Focus</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Upcoming Tasks */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Icon name="clipboard-list" size={24} color="#2196F3" />
            <Text style={styles.cardTitle}>Upcoming Tasks</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Tasks')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          
          {upcomingTasks.length > 0 ? (
            upcomingTasks.map((task, index) => (
              <TouchableOpacity 
                key={task.id} 
                style={styles.taskItem}
                onPress={() => navigation.navigate('Tasks')}
              >
                <View style={styles.taskContent}>
                  <View style={[
                    styles.taskBullet,
                    { backgroundColor: ['#FF6B6B', '#4ECDC4', '#45B7D1'][index % 3] }
                  ]} />
                  <Text style={styles.taskText}>{task.text}</Text>
                </View>
                <Icon name="chevron-right" size={20} color="#666" />
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Icon name="circle-outline" size={48} color="#666" />
              <Text style={styles.emptyStateText}>No pending tasks</Text>
              <Text style={styles.emptyStateSubText}>Add some tasks to get started</Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.label}
              style={styles.actionButton}
              onPress={() => navigation.navigate(action.screen)}
            >
              <LinearGradient
                colors={[`${action.color}40`, `${action.color}20`]}
                style={styles.actionGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Icon name={action.icon} size={28} />
              </LinearGradient>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Motivation Quote */}
        <View style={styles.quoteCard}>
          <Icon name="format-quote-open" size={24} color="#8A2BE2" style={[styles.quoteIcon, styles.quoteIconOpen]} />
          <Text style={styles.quoteText}>
            Productivity is never an accident. It is always the result of a commitment to excellence, intelligent planning, and focused effort.
          </Text>
          <Icon name="format-quote-close" size={24} color="#8A2BE2" style={[styles.quoteIcon, styles.quoteIconClose]} />
        </View>
        
        {/* Добавляем дополнительное пространство внизу для безопасной прокрутки */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.primary,
    height: '100vh',
  },
  contentContainer: {
    paddingBottom: 40, // Для безопасной прокрутки
  },
  header: {
    width: '100%',
  },
  gradientHeader: {
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    color: theme.textSecondary,
  },
  profileButton: {
    padding: 8,
  },
  card: {
    backgroundColor: theme.darkGray,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.textWhite,
    marginLeft: 10,
    flex: 1,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#8A2BE2',
    marginLeft: 5,
  },
  sectionLabel: {
    fontSize: 14,
    color: theme.textLight,
    marginBottom: 12,
    marginTop: 8,
  },
  horizontalOptions: {
    paddingHorizontal: 5,
    paddingBottom: 10,
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  optionButton: {
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 4,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.midGray,
    backgroundColor: 'rgba(255,255,255,0.05)',
    minWidth: 80,
  },
  selectedOption: {
    backgroundColor: 'rgba(138, 43, 226, 0.1)',
    borderWidth: 2,
    transform: [{ scale: 1.05 }],
  },
  emoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  optionLabel: {
    color: theme.textLight,
    fontSize: 12,
    marginTop: 4,
  },
  analyzeButton: {
    marginTop: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gradientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  analyzeButtonText: {
    color: theme.textWhite,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  analyzingButton: {
    opacity: 0.8,
  },
  recommendationCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
  },
  recommendationText: {
    color: theme.textLight,
    fontSize: 14,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  progressContainer: {
    marginTop: 10,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.textWhite,
  },
  progressSubLabel: {
    fontSize: 14,
    color: theme.textSecondary,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: theme.midGray,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#00FA9A',
    borderRadius: 4,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    color: theme.textLight,
    marginLeft: 8,
    fontSize: 14,
  },
  seeAllText: {
    color: '#8A2BE2',
    fontSize: 14,
    fontWeight: '500',
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.midGray,
  },
  taskContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  taskBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  taskText: {
    color: theme.textLight,
    fontSize: 14,
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    color: theme.textLight,
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
  },
  emptyStateSubText: {
    color: theme.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.textWhite,
    marginHorizontal: 20,
    marginTop: 30,
    marginBottom: 15,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
  },
  actionGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    color: theme.textLight,
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  quoteCard: {
    backgroundColor: theme.darkGray,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    marginTop: 10,
    position: 'relative',
  },
  quoteIcon: {
    position: 'absolute',
    opacity: 0.3,
  },
  quoteIconOpen: {
    top: 10,
    left: 10,
  },
  quoteIconClose: {
    bottom: 10,
    right: 10,
  },
  quoteText: {
    color: theme.textLight,
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 10,
  },
  bottomSpacer: {
    height: 40,
  },
});