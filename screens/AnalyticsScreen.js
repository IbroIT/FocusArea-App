import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Dimensions,
  TouchableOpacity,
  Animated,
  Easing
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from '../utils/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { Svg, Circle, G, Line, Text as SvgText, Path } from 'react-native-svg';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function AnalyticsScreen({ navigation }) {
  const [analytics, setAnalytics] = useState({
    totalTasks: 42,
    completedTasks: 35,
    focusTime: 284, // minutes
    dailyGoal: 120,
    distractions: 18,
    productivityScore: 83,
    streakDays: 7,
    weeklyData: [65, 78, 85, 92, 76, 88, 94], // Weekly productivity scores
    focusSessions: [25, 35, 20, 45, 30, 40, 35], // Minutes per day
    taskCompletion: [85, 78, 92, 88, 76, 95, 90], // Percentages
  });

  const [timeRange, setTimeRange] = useState('week'); // 'week', 'month', 'quarter'
  const [selectedMetric, setSelectedMetric] = useState('productivity');

  // Анимационные значения
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    loadAnalytics();
    startAnimations();
  }, []);

  useEffect(() => {
    // Анимация прогресса при изменении данных
    Animated.timing(progressAnim, {
      toValue: analytics.productivityScore,
      duration: 1500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [analytics.productivityScore]);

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

  const loadAnalytics = async () => {
    try {
      const tasks = await AsyncStorage.getItem('tasks');
      if (tasks) {
        const parsedTasks = JSON.parse(tasks);
        const completed = parsedTasks.filter(t => t.completed).length;
        
        // Загрузить данные фокус-сессий
        const focusSessions = await AsyncStorage.getItem('focusSessions') || '[]';
        const parsedSessions = JSON.parse(focusSessions);
        const totalFocusTime = parsedSessions.reduce((sum, session) => sum + session.duration, 0);
        
        setAnalytics(prev => ({
          ...prev,
          totalTasks: parsedTasks.length,
          completedTasks: completed,
          focusTime: totalFocusTime,
        }));
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  };

  const metrics = [
    { 
      key: 'productivity', 
      label: 'Productivity Score', 
      value: analytics.productivityScore, 
      unit: '%', 
      color: '#00FA9A',
      gradient: ['#00FA9A', '#00C853'],
      icon: 'trending-up'
    },
    { 
      key: 'focus', 
      label: 'Focus Time', 
      value: analytics.focusTime, 
      unit: 'min', 
      color: '#8A2BE2',
      gradient: ['#8A2BE2', '#4B0082'],
      icon: 'target'
    },
    { 
      key: 'tasks', 
      label: 'Task Completion', 
      value: Math.round((analytics.completedTasks / analytics.totalTasks) * 100), 
      unit: '%', 
      color: '#2196F3',
      gradient: ['#2196F3', '#0D47A1'],
      icon: 'check-circle'
    },
    { 
      key: 'streak', 
      label: 'Current Streak', 
      value: analytics.streakDays, 
      unit: 'days', 
      color: '#FF9800',
      gradient: ['#FF9800', '#FF5722'],
      icon: 'fire'
    },
  ];

  const getSelectedData = () => {
    switch (selectedMetric) {
      case 'productivity':
        return analytics.weeklyData;
      case 'focus':
        return analytics.focusSessions;
      case 'tasks':
        return analytics.taskCompletion;
      default:
        return analytics.weeklyData;
    }
  };

  const getChartData = () => {
    const data = getSelectedData();
    const maxValue = Math.max(...data);
    const chartWidth = width - 80;
    const chartHeight = 150;
    
    return data.map((value, index) => ({
      x: (index * (chartWidth / (data.length - 1))) + 40,
      y: chartHeight - ((value / maxValue) * chartHeight) + 50,
      value,
    }));
  };

  const renderLineChart = () => {
    const data = getChartData();
    const chartWidth = width - 80;
    const chartHeight = 150;
    
    if (data.length < 2) return null;

    // Создаем путь для линии
    let path = `M ${data[0].x} ${data[0].y}`;
    for (let i = 1; i < data.length; i++) {
      path += ` L ${data[i].x} ${data[i].y}`;
    }

    return (
      <Svg width={width} height={200}>
        {/* Grid Lines */}
        <G>
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => (
            <Line
              key={`grid-${index}`}
              x1="40"
              y1={50 + (ratio * chartHeight)}
              x2={width - 40}
              y2={50 + (ratio * chartHeight)}
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="1"
            />
          ))}
        </G>

        {/* Line Chart */}
        <Path
          d={path}
          fill="none"
          stroke={metrics.find(m => m.key === selectedMetric)?.color || '#00FA9A'}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data Points */}
        {data.map((point, index) => (
          <G key={`point-${index}`}>
            <Circle
              cx={point.x}
              cy={point.y}
              r="5"
              fill={metrics.find(m => m.key === selectedMetric)?.color || '#00FA9A'}
            />
            <Circle
              cx={point.x}
              cy={point.y}
              r="8"
              fill="rgba(255, 255, 255, 0.2)"
            />
            {/* Tooltip on hover would be nice but complex in React Native SVG */}
          </G>
        ))}

        {/* X-Axis Labels */}
        <G>
          {WEEK_DAYS.map((day, index) => (
            <SvgText
              key={`label-${index}`}
              x={40 + (index * (chartWidth / (data.length - 1)))}
              y="210"
              fill="#999"
              fontSize="12"
              textAnchor="middle"
            >
              {day}
            </SvgText>
          ))}
        </G>

        {/* Y-Axis Labels */}
        <SvgText
          x="20"
          y="60"
          fill="#999"
          fontSize="12"
          textAnchor="end"
        >
          100%
        </SvgText>
        <SvgText
          x="20"
          y="110"
          fill="#999"
          fontSize="12"
          textAnchor="end"
        >
          50%
        </SvgText>
        <SvgText
          x="20"
          y="160"
          fill="#999"
          fontSize="12"
          textAnchor="end"
        >
          0%
        </SvgText>
      </Svg>
    );
  };

  const renderRadialProgress = () => {
    const circumference = 2 * Math.PI * 60;
    const progress = analytics.productivityScore;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
      <Svg width="150" height="150">
        {/* Background Circle */}
        <Circle
          cx="75"
          cy="75"
          r="60"
          stroke="rgba(255, 255, 255, 0.1)"
          strokeWidth="10"
          fill="none"
        />
        
        {/* Progress Circle */}
        <Circle
          cx="75"
          cy="75"
          r="60"
          stroke="#00FA9A"
          strokeWidth="10"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin="75, 75"
        />
        
        {/* Center Text */}
        <SvgText
          x="75"
          y="75"
          fill="#FFF"
          fontSize="28"
          fontWeight="bold"
          textAnchor="middle"
          alignmentBaseline="middle"
        >
          {progress}%
        </SvgText>
        <SvgText
          x="75"
          y="95"
          fill="#999"
          fontSize="12"
          textAnchor="middle"
          alignmentBaseline="middle"
        >
          Score
        </SvgText>
      </Svg>
    );
  };

  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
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
              <Text style={styles.title}>Analytics Dashboard</Text>
              <Text style={styles.subtitle}>Track your productivity journey</Text>
            </View>
          </View>
          
          {/* Time Range Selector */}
          <View style={styles.timeRangeContainer}>
            {['week', 'month', 'quarter'].map((range) => (
              <TouchableOpacity
                key={range}
                style={[
                  styles.timeRangeButton,
                  timeRange === range && styles.timeRangeButtonActive
                ]}
                onPress={() => setTimeRange(range)}
              >
                <Text style={[
                  styles.timeRangeText,
                  timeRange === range && styles.timeRangeTextActive
                ]}>
                  {range.charAt(0).toUpperCase() + range.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Main Score Card */}
      <Animated.View 
        style={[
          styles.mainScoreCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <LinearGradient
          colors={['#1E1E1E', '#2D2D2D']}
          style={styles.mainScoreGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.mainScoreContent}>
            <View style={styles.radialProgressContainer}>
              {renderRadialProgress()}
            </View>
            <View style={styles.scoreDetails}>
              <Text style={styles.scoreTitle}>Overall Productivity</Text>
              <Text style={styles.scoreValue}>{analytics.productivityScore}%</Text>
              <Text style={styles.scoreDescription}>
                {analytics.productivityScore >= 90 ? 'Excellent! Keep it up!' :
                 analytics.productivityScore >= 75 ? 'Great job! Almost there!' :
                 analytics.productivityScore >= 60 ? 'Good progress!' :
                 'Room for improvement!'}
              </Text>
              <View style={styles.scoreStats}>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Focus Sessions:</Text>
                  <Text style={styles.statValue}>12 sessions</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Avg Focus Time:</Text>
                  <Text style={styles.statValue}>{Math.round(analytics.focusTime / 12)} min/session</Text>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Metric Cards */}
      <Animated.View 
        style={[
          styles.metricsContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.metricsScrollContent}
        >
          {metrics.map((metric) => (
            <TouchableOpacity
              key={metric.key}
              style={[
                styles.metricCard,
                selectedMetric === metric.key && styles.metricCardSelected
              ]}
              onPress={() => setSelectedMetric(metric.key)}
            >
              <LinearGradient
                colors={metric.gradient}
                style={styles.metricGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
              <View style={styles.metricContent}>
                <Icon name={metric.icon} size={24} color={theme.textWhite} style={styles.metricIcon} />
                <Text style={styles.metricValue}>{metric.value}{metric.unit}</Text>
                <Text style={styles.metricLabel}>{metric.label}</Text>
              </View>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Animated.View>

      {/* Chart Section */}
      <Animated.View 
        style={[
          styles.chartCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <LinearGradient
          colors={['#1E1E1E', '#2D2D2D']}
          style={styles.chartGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>
              {selectedMetric === 'productivity' ? 'Productivity Trend' :
               selectedMetric === 'focus' ? 'Focus Time Distribution' :
               'Task Completion Rate'}
            </Text>
            <Text style={styles.chartSubtitle}>Last 7 days</Text>
          </View>
          
          {/* Chart */}
          <View style={styles.chartContainer}>
            {renderLineChart()}
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Insights Section */}
      <Animated.View 
        style={[
          styles.insightsCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <LinearGradient
          colors={['#1E1E1E', '#2D2D2D']}
          style={styles.insightsGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.insightsTitle}>AI Insights</Text>
          
          <View style={styles.insightItem}>
            <View style={styles.insightIconContainer}>
              <Icon name="lightbulb" size={20} color="#8A2BE2" />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightText}>
                Your productivity peaks on Wednesday afternoons. Schedule important tasks then!
              </Text>
            </View>
          </View>
          
          <View style={styles.insightItem}>
            <View style={styles.insightIconContainer}>
              <Icon name="target" size={20} color="#8A2BE2" />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightText}>
                You're most focused in 25-minute intervals. Try Pomodoro technique more often.
              </Text>
            </View>
          </View>
          
          <View style={styles.insightItem}>
            <View style={styles.insightIconContainer}>
              <Icon name="chart-line" size={20} color="#8A2BE2" />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightText}>
                Task completion rate increased by 15% this week. Keep up the momentum!
              </Text>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Recommendations */}
      <Animated.View 
        style={[
          styles.recommendationsCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <LinearGradient
          colors={['#1E1E1E', '#2D2D2D']}
          style={styles.recommendationsGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.recommendationsTitle}>Recommendations</Text>
          
          <View style={styles.recommendationItem}>
            <View style={[styles.recommendationBadge, { backgroundColor: '#8A2BE2' }]}>
              <Text style={styles.recommendationBadgeText}>Focus</Text>
            </View>
            <Text style={styles.recommendationText}>
              Try 2 more focus sessions this week to reach your goal
            </Text>
          </View>
          
          <View style={styles.recommendationItem}>
            <View style={[styles.recommendationBadge, { backgroundColor: '#00FA9A' }]}>
              <Text style={styles.recommendationBadgeText}>Tasks</Text>
            </View>
            <Text style={styles.recommendationText}>
              Break down complex tasks into smaller steps for better completion rate
            </Text>
          </View>
          
          <View style={styles.recommendationItem}>
            <View style={[styles.recommendationBadge, { backgroundColor: '#2196F3' }]}>
              <Text style={styles.recommendationBadgeText}>Balance</Text>
            </View>
            <Text style={styles.recommendationText}>
              Schedule 10-minute breaks every hour to prevent burnout
            </Text>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Stats Summary */}
      <View style={styles.statsSummary}>
        <View style={styles.statBlock}>
          <Text style={styles.statBlockNumber}>{analytics.totalTasks}</Text>
          <Text style={styles.statBlockLabel}>Total Tasks</Text>
        </View>
        
        <View style={styles.statDivider} />
        
        <View style={styles.statBlock}>
          <Text style={styles.statBlockNumber}>{analytics.completedTasks}</Text>
          <Text style={styles.statBlockLabel}>Completed</Text>
        </View>
        
        <View style={styles.statDivider} />
        
        <View style={styles.statBlock}>
          <Text style={styles.statBlockNumber}>{analytics.distractions}</Text>
          <Text style={styles.statBlockLabel}>Distractions</Text>
        </View>
        
        <View style={styles.statDivider} />
        
        <View style={styles.statBlock}>
          <Text style={styles.statBlockNumber}>{analytics.streakDays}</Text>
          <Text style={styles.statBlockLabel}>Day Streak</Text>
        </View>
      </View>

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
    paddingBottom: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    padding: 10,
  },
  headerLeft: {
    flex: 1,
    marginLeft: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.textWhite,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: theme.textSecondary,
    marginBottom: 20,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 25,
    padding: 5,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    alignItems: 'center',
  },
  timeRangeButtonActive: {
    backgroundColor: 'rgba(138, 43, 226, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(138, 43, 226, 0.3)',
  },
  timeRangeText: {
    color: theme.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  timeRangeTextActive: {
    color: '#8A2BE2',
    fontWeight: '600',
  },
  mainScoreCard: {
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
  mainScoreGradient: {
    padding: 25,
  },
  mainScoreContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radialProgressContainer: {
    marginRight: 25,
  },
  scoreDetails: {
    flex: 1,
  },
  scoreTitle: {
    fontSize: 16,
    color: theme.textSecondary,
    marginBottom: 5,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: '800',
    color: theme.textWhite,
    marginBottom: 10,
  },
  scoreDescription: {
    fontSize: 14,
    color: theme.textLight,
    marginBottom: 15,
    lineHeight: 20,
  },
  scoreStats: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    padding: 15,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  statValue: {
    fontSize: 12,
    color: theme.textLight,
    fontWeight: '600',
  },
  metricsContainer: {
    marginTop: 20,
  },
  metricsScrollContent: {
    paddingHorizontal: 20,
    paddingRight: 10,
  },
  metricCard: {
    width: 120,
    height: 120,
    borderRadius: 15,
    marginRight: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  metricCardSelected: {
    transform: [{ scale: 1.05 }],
  },
  metricGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricContent: {
    alignItems: 'center',
  },
  metricIcon: {
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 5,
  },
  metricLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  chartCard: {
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
  chartGradient: {
    padding: 25,
  },
  chartHeader: {
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 5,
  },
  chartSubtitle: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  chartContainer: {
    alignItems: 'center',
  },
  insightsCard: {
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
  insightsGradient: {
    padding: 25,
  },
  insightsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 20,
  },
  insightItem: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 15,
  },
  insightIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(138, 43, 226, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  insightContent: {
    flex: 1,
  },
  insightText: {
    fontSize: 14,
    color: theme.textLight,
    lineHeight: 20,
  },
  recommendationsCard: {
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
  recommendationsGradient: {
    padding: 25,
  },
  recommendationsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 20,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 15,
  },
  recommendationBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginRight: 15,
  },
  recommendationBadgeText: {
    color: theme.textWhite,
    fontSize: 10,
    fontWeight: '600',
  },
  recommendationText: {
    flex: 1,
    fontSize: 14,
    color: theme.textLight,
    lineHeight: 20,
  },
  statsSummary: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: theme.darkGray,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
  },
  statBlock: {
    flex: 1,
    alignItems: 'center',
  },
  statBlockNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 5,
  },
  statBlockLabel: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 10,
  },
  bottomSpacer: {
    height: 500,
  },
});