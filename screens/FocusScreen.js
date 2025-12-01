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
  Vibration
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../utils/theme';

const { width, height } = Dimensions.get('window');

const PHASES = {
  warmup: { 
    name: 'Warm Up', 
    duration: 5 * 60, // 5 minutes
    color: '#FF9800',
    gradient: ['#FF9800', '#FF5722'],
    description: 'Prepare your mind for focused work'
  },
  focus: { 
    name: 'Deep Focus', 
    duration: 25 * 60, // 25 minutes
    color: '#4CAF50',
    gradient: ['#4CAF50', '#2E7D32'],
    description: 'Immerse yourself in deep work'
  },
  break: { 
    name: 'Break Time', 
    duration: 5 * 60, // 5 minutes
    color: '#2196F3',
    gradient: ['#2196F3', '#0D47A1'],
    description: 'Relax and recharge'
  }
};

export default function FocusScreen({ navigation }) {
  const [timeLeft, setTimeLeft] = useState(PHASES.warmup.duration);
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState('warmup');
  const [completedSessions, setCompletedSessions] = useState(0);
  const [focusScore, setFocusScore] = useState(85);
  
  // Анимационные значения
  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  
  const currentPhase = PHASES[phase];
  const progressPercentage = ((currentPhase.duration - timeLeft) / currentPhase.duration) * 100;

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft => timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      Vibration.vibrate([500, 200, 500]);
      
      if (phase === 'warmup') {
        transitionToPhase('focus');
      } else if (phase === 'focus') {
        setCompletedSessions(prev => prev + 1);
        transitionToPhase('break');
      } else {
        completeSession();
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, phase]);

  useEffect(() => {
    // Анимация прогресса
    Animated.timing(progressAnim, {
      toValue: progressPercentage,
      duration: 1000,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();

    // Анимация пульсации при активной сессии
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.02,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Анимация вращения для визуализации времени
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 60000, // 1 минута
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    } else {
      pulseAnim.setValue(1);
      rotateAnim.setValue(0);
    }
  }, [isActive, progressPercentage]);

  const transitionToPhase = (newPhase) => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setPhase(newPhase);
      setTimeLeft(PHASES[newPhase].duration);
      scaleAnim.setValue(1);
      progressAnim.setValue(0);
    });
  };

  const completeSession = () => {
    setIsActive(false);
    
    // Показать результаты сессии
    setTimeout(() => {
      alert(`Session Complete!\n\nFocus Score: ${focusScore}%\nSessions Completed: ${completedSessions}\n\nAI is analyzing your focus patterns...`);
    }, 500);
  };

  const startSession = () => {
    setIsActive(true);
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  const pauseSession = () => {
    setIsActive(false);
    Vibration.vibrate(100);
  };

  const resetSession = () => {
    setIsActive(false);
    setTimeLeft(currentPhase.duration);
    progressAnim.setValue(0);
    Vibration.vibrate([100, 50, 100]);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[theme.primary, theme.darkGray]}
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Focus Session</Text>
          <View style={styles.sessionBadge}>
            <Text style={styles.sessionBadgeText}>{completedSessions} Sessions</Text>
          </View>
        </View>

        {/* Main Timer */}
        <View style={styles.timerContainer}>
          <Animated.View 
            style={[
              styles.timerCircle,
              {
                transform: [
                  { scale: scaleAnim },
                  { scale: pulseAnim },
                  { rotate: rotateInterpolate }
                ]
              }
            ]}
          >
            <LinearGradient
              colors={currentPhase.gradient}
              style={styles.timerGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
              <Text style={styles.timerLabel}>TIME REMAINING</Text>
            </LinearGradient>
            
            {/* Progress Circle */}
            <Animated.View style={[styles.progressRing, {
              width: progressAnim.interpolate({
                inputRange: [0, 100],
                outputRange: [280, 320]
              }),
              height: progressAnim.interpolate({
                inputRange: [0, 100],
                outputRange: [280, 320]
              }),
              borderColor: currentPhase.color,
              opacity: progressAnim.interpolate({
                inputRange: [0, 100],
                outputRange: [0.3, 0.8]
              })
            }]} />
          </Animated.View>

          {/* Phase Info */}
          <View style={styles.phaseContainer}>
            <View style={styles.phaseBadge}>
              <View style={[styles.phaseDot, { backgroundColor: currentPhase.color }]} />
              <Text style={styles.phaseName}>{currentPhase.name}</Text>
            </View>
            <Text style={styles.phaseDescription}>{currentPhase.description}</Text>
            
            {/* Progress Bar */}
            <View style={styles.progressBarContainer}>
              <Animated.View 
                style={[
                  styles.progressBar,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 100],
                      outputRange: ['0%', '100%']
                    }),
                    backgroundColor: currentPhase.color
                  }
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {Math.round(progressPercentage)}% Complete
            </Text>
          </View>
        </View>

        {/* Control Buttons */}
        <View style={styles.controls}>
          {!isActive ? (
            <TouchableOpacity
              style={styles.startButton}
              onPress={startSession}
            >
              <LinearGradient
                colors={['#4CAF50', '#2E7D32']}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.startButtonText}>▶ Start Session</Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.pauseButton}
              onPress={pauseSession}
            >
              <LinearGradient
                colors={['#FF9800', '#FF5722']}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.pauseButtonText}>⏸ Pause</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
          
          <View style={styles.secondaryControls}>
            <TouchableOpacity
              style={styles.resetButton}
              onPress={resetSession}
            >
              <Text style={styles.resetButtonText}>↻ Reset</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.endButton}
              onPress={completeSession}
            >
              <Text style={styles.endButtonText}>End Session</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{focusScore}</Text>
            <Text style={styles.statLabel}>Focus Score</Text>
            <View style={styles.scoreBar}>
              <View 
                style={[
                  styles.scoreFill, 
                  { width: `${focusScore}%`, backgroundColor: focusScore > 80 ? '#4CAF50' : focusScore > 60 ? '#FF9800' : '#F44336' }
                ]} 
              />
            </View>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{formatTime(currentPhase.duration - timeLeft)}</Text>
            <Text style={styles.statLabel}>Time Focused</Text>
            <Text style={styles.statSubLabel}>Current Session</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{completedSessions}</Text>
            <Text style={styles.statLabel}>Sessions Today</Text>
            <Text style={styles.statSubLabel}>Goal: 4 sessions</Text>
          </View>
        </View>

        {/* Tips */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>Focus Tips</Text>
          <View style={styles.tipItem}>
            <Text style={styles.tipIcon}>💡</Text>
            <Text style={styles.tipText}>Close distracting apps and notifications</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipIcon}>🌿</Text>
            <Text style={styles.tipText}>Take deep breaths during warm-up phase</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipIcon}>🎯</Text>
            <Text style={styles.tipText}>Set a clear goal for this session</Text>
          </View>
        </View>
        
        {/* Добавляем дополнительное пространство внизу для безопасной прокрутки */}
        <View style={styles.bottomSpacer} />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    height: '100vh',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    marginBottom: 30,
  },
  backButton: {
    padding: 10,
  },
  backButtonText: {
    fontSize: 24,
    color: theme.textWhite,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.textWhite,
  },
  sessionBadge: {
    backgroundColor: 'rgba(138, 43, 226, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#8A2BE2',
  },
  sessionBadgeText: {
    color: '#8A2BE2',
    fontSize: 12,
    fontWeight: '600',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  timerCircle: {
    width: 300,
    height: 300,
    borderRadius: 150,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  timerGradient: {
    width: 260,
    height: 260,
    borderRadius: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: {
    fontSize: 60,
    fontWeight: '800',
    color: theme.textWhite,
    letterSpacing: 2,
  },
  timerLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    letterSpacing: 1,
    marginTop: 5,
  },
  progressRing: {
    position: 'absolute',
    borderRadius: 160,
    borderWidth: 4,
  },
  phaseContainer: {
    alignItems: 'center',
    width: '100%',
  },
  phaseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 25,
    marginBottom: 10,
  },
  phaseDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  phaseName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.textWhite,
  },
  phaseDescription: {
    fontSize: 14,
    color: theme.textLight,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  progressBarContainer: {
    width: '80%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: theme.textLight,
  },
  controls: {
    alignItems: 'center',
    marginBottom: 40,
  },
  startButton: {
    width: '80%',
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  pauseButton: {
    width: '80%',
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#FF9800',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.textWhite,
    letterSpacing: 1,
  },
  pauseButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.textWhite,
    letterSpacing: 1,
  },
  secondaryControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '80%',
  },
  resetButton: {
    paddingHorizontal: 25,
    paddingVertical: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  resetButtonText: {
    color: theme.textLight,
    fontSize: 14,
    fontWeight: '600',
  },
  endButton: {
    paddingHorizontal: 25,
    paddingVertical: 12,
    backgroundColor: 'rgba(244, 67, 54, 0.2)',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(244, 67, 54, 0.3)',
  },
  endButtonText: {
    color: '#F44336',
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 15,
    marginHorizontal: 5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: theme.textLight,
    marginBottom: 8,
  },
  statSubLabel: {
    fontSize: 10,
    color: theme.textSecondary,
  },
  scoreBar: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 5,
  },
  scoreFill: {
    height: '100%',
    borderRadius: 2,
  },
  tipsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.textWhite,
    marginBottom: 15,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tipIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: theme.textLight,
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 40,
  },
});