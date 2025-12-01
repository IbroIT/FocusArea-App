import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Animated,
  Easing,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from '../utils/theme';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const ENERGY_LEVELS = [
  { value: 'low', label: 'Low', emoji: '😴', color: '#F44336', description: 'Need frequent breaks' },
  { value: 'medium', label: 'Medium', emoji: '😊', color: '#FF9800', description: 'Steady throughout day' },
  { value: 'high', label: 'High', emoji: '⚡', color: '#4CAF50', description: 'Consistent high energy' },
  { value: 'variable', label: 'Variable', emoji: '🌊', color: '#2196F3', description: 'Changes throughout day' },
];

const PROCRASTINATION_TYPES = [
  { value: 'overwhelmed', label: 'Feeling Overwhelmed', emoji: '🌊' },
  { value: 'distractions', label: 'Too Many Distractions', emoji: '📱' },
  { value: 'perfectionism', label: 'Perfectionism', emoji: '🎯' },
  { value: 'lack_motivation', label: 'Lack of Motivation', emoji: '😔' },
  { value: 'unclear_goals', label: 'Unclear Goals', emoji: '🎯' },
  { value: 'fatigue', label: 'Mental Fatigue', emoji: '😴' },
];

export default function OnboardingScreen({ navigation }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [goals, setGoals] = useState('');
  const [habits, setHabits] = useState('');
  const [energy, setEnergy] = useState('');
  const [procrastinationReasons, setProcrastinationReasons] = useState([]);
  const [preferences, setPreferences] = useState('');
  
  // Анимационные значения
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const steps = [
    { title: 'Welcome!', subtitle: "Let's optimize your productivity journey together" },
    { title: 'Your Goals', subtitle: "What do you want to achieve with this app?" },
    { title: 'Daily Habits', subtitle: "What productive habits do you want to build?" },
    { title: 'Energy Patterns', subtitle: "When are you most productive during the day?" },
    { title: 'Challenges', subtitle: "What usually stops you from being productive?" },
    { title: 'Preferences', subtitle: "How do you prefer to work?" },
    { title: 'Complete!', subtitle: "All set! Let's get started" },
  ];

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
      Animated.timing(progressAnim, {
        toValue: (currentStep + 1) / steps.length * 100,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  };

  React.useEffect(() => {
    startAnimations();
  }, [currentStep]);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      // Валидация текущего шага
      if (currentStep === 1 && !goals.trim()) {
        shakeAnimation();
        return;
      }
      setCurrentStep(currentStep + 1);
    } else {
      completeOnboarding();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const shakeAnimation = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const toggleProcrastinationReason = (value) => {
    setProcrastinationReasons(prev => {
      if (prev.includes(value)) {
        return prev.filter(item => item !== value);
      } else {
        return [...prev, value];
      }
    });
  };

  const completeOnboarding = async () => {
    const userData = {
      name: 'New User', // Можно добавить поле для имени
      goals,
      habits,
      energy,
      procrastinationReasons,
      preferences,
      onboarded: true,
      onboardedDate: new Date().toISOString(),
      streakDays: 0,
      level: 1,
      xp: 0,
    };
    await AsyncStorage.setItem('userData', JSON.stringify(userData));
    navigation.replace('Home');
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <Animated.View 
            style={[
              styles.welcomeContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <Text style={styles.welcomeEmoji}>🚀</Text>
            <Text style={styles.welcomeTitle}>Welcome to ProdAI!</Text>
            <Text style={styles.welcomeText}>
              Your personal AI-powered productivity assistant is ready to help you achieve more with less stress.
            </Text>
            <View style={styles.welcomeFeatures}>
              <View style={styles.featureItem}>
                <Text style={styles.featureEmoji}>🤖</Text>
                <Text style={styles.featureText}>AI-Powered Insights</Text>
              </View>
              <View style={styles.featureItem}>
                <Text style={styles.featureEmoji}>🎯</Text>
                <Text style={styles.featureText}>Personalized Focus</Text>
              </View>
              <View style={styles.featureItem}>
                <Text style={styles.featureEmoji}>📊</Text>
                <Text style={styles.featureText}>Smart Analytics</Text>
              </View>
            </View>
          </Animated.View>
        );

      case 1:
        return (
          <Animated.View 
            style={[
              styles.stepContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <Text style={styles.stepHint}>
              Examples: "Complete project by Friday", "Learn new skill monthly", "Improve focus by 50%"
            </Text>
            <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
              <TextInput
                style={styles.textArea}
                placeholder="What are your main productivity goals?"
                placeholderTextColor="#666"
                value={goals}
                onChangeText={setGoals}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
            </Animated.View>
            {!goals.trim() && (
              <Text style={styles.validationText}>Please enter at least one goal</Text>
            )}
          </Animated.View>
        );

      case 2:
        return (
          <Animated.View 
            style={[
              styles.stepContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <Text style={styles.stepHint}>
              Examples: "Morning planning", "Daily exercise", "Evening review", "Digital detox"
            </Text>
            <TextInput
              style={styles.textArea}
              placeholder="What productive habits would you like to build?"
              placeholderTextColor="#666"
              value={habits}
              onChangeText={setHabits}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </Animated.View>
        );

      case 3:
        return (
          <Animated.View 
            style={[
              styles.stepContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <Text style={styles.stepHint}>Select your typical energy pattern throughout the day</Text>
            <View style={styles.energyOptions}>
              {ENERGY_LEVELS.map((level) => (
                <TouchableOpacity
                  key={level.value}
                  style={[
                    styles.energyOption,
                    energy === level.value && styles.energyOptionSelected,
                    { borderColor: level.color }
                  ]}
                  onPress={() => setEnergy(level.value)}
                >
                  <Text style={[styles.energyEmoji, { fontSize: 32 }]}>{level.emoji}</Text>
                  <Text style={styles.energyLabel}>{level.label}</Text>
                  <Text style={styles.energyDescription}>{level.description}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        );

      case 4:
        return (
          <Animated.View 
            style={[
              styles.stepContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <Text style={styles.stepHint}>Select all that apply to you</Text>
            <View style={styles.procrastinationGrid}>
              {PROCRASTINATION_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.procrastinationChip,
                    procrastinationReasons.includes(type.value) && styles.procrastinationChipSelected
                  ]}
                  onPress={() => toggleProcrastinationReason(type.value)}
                >
                  <Text style={styles.procrastinationEmoji}>{type.emoji}</Text>
                  <Text style={[
                    styles.procrastinationLabel,
                    procrastinationReasons.includes(type.value) && styles.procrastinationLabelSelected
                  ]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        );

      case 5:
        return (
          <Animated.View 
            style={[
              styles.stepContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <Text style={styles.stepHint}>
              Examples: "25-minute focus sessions", "Morning deep work", "Music while working"
            </Text>
            <TextInput
              style={styles.textArea}
              placeholder="How do you prefer to work? Any specific preferences?"
              placeholderTextColor="#666"
              value={preferences}
              onChangeText={setPreferences}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </Animated.View>
        );

      case 6:
        return (
          <Animated.View 
            style={[
              styles.completionContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <LinearGradient
              colors={['#8A2BE2', '#4B0082']}
              style={styles.completionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.completionEmoji}>🎉</Text>
              <Text style={styles.completionTitle}>Setup Complete!</Text>
              <Text style={styles.completionText}>
                Your personalized productivity plan is ready. Based on your inputs:
              </Text>
              
              <View style={styles.summaryContainer}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Focus Areas:</Text>
                  <Text style={styles.summaryValue}>
                    {goals.split('\n')[0] || 'Not specified'}
                  </Text>
                </View>
                
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Energy Pattern:</Text>
                  <Text style={styles.summaryValue}>
                    {ENERGY_LEVELS.find(l => l.value === energy)?.label || 'Not specified'}
                  </Text>
                </View>
                
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Challenges:</Text>
                  <Text style={styles.summaryValue}>
                    {procrastinationReasons.length} identified
                  </Text>
                </View>
              </View>
              
              <Text style={styles.readyText}>
                Get ready for personalized AI recommendations and optimized workflows!
              </Text>
            </LinearGradient>
          </Animated.View>
        );

      default:
        return null;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Progress Bar */}
          <View style={styles.progressContainer}>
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
            <Text style={styles.progressText}>
              Step {currentStep + 1} of {steps.length}
            </Text>
          </View>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.stepTitle}>{steps[currentStep].title}</Text>
            <Text style={styles.stepSubtitle}>{steps[currentStep].subtitle}</Text>
          </View>

          {/* Step Content */}
          {renderStepContent()}

          {/* Navigation Buttons */}
          <View style={styles.navigationContainer}>
            {currentStep > 0 && (
              <TouchableOpacity style={styles.backButton} onPress={prevStep}>
                <Text style={styles.backButtonText}>← Back</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity style={styles.nextButton} onPress={nextStep}>
              <LinearGradient
                colors={currentStep === steps.length - 1 ? ['#00FA9A', '#00C853'] : ['#8A2BE2', '#4B0082']}
                style={styles.nextButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.nextButtonText}>
                  {currentStep === steps.length - 1 ? 'Get Started 🚀' : 'Continue →'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Step Indicators */}
          <View style={styles.stepIndicators}>
            {steps.map((_, index) => (
              <View 
                key={index} 
                style={[
                  styles.stepIndicator,
                  index <= currentStep && styles.stepIndicatorActive
                ]} 
              />
            ))}
          </View>

          {/* Skip Option (only for first few steps) */}
          {currentStep < 3 && (
            <TouchableOpacity 
              style={styles.skipButton}
              onPress={() => setCurrentStep(steps.length - 1)}
            >
              <Text style={styles.skipButtonText}>Skip to end</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
  },
  progressContainer: {
    marginBottom: 30,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#8A2BE2',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: theme.textSecondary,
    textAlign: 'right',
  },
  header: {
    marginBottom: 30,
  },
  stepTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: theme.textWhite,
    marginBottom: 10,
  },
  stepSubtitle: {
    fontSize: 16,
    color: theme.textLight,
    lineHeight: 24,
  },
  welcomeContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  welcomeEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 20,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: 16,
    color: theme.textLight,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  welcomeFeatures: {
    width: '100%',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
  },
  featureEmoji: {
    fontSize: 24,
    marginRight: 15,
  },
  featureText: {
    fontSize: 16,
    color: theme.textWhite,
    fontWeight: '600',
  },
  stepContainer: {
    flex: 1,
  },
  stepHint: {
    fontSize: 14,
    color: theme.textSecondary,
    marginBottom: 20,
    fontStyle: 'italic',
  },
  textArea: {
    backgroundColor: theme.darkGray,
    borderRadius: 15,
    padding: 20,
    color: theme.textWhite,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    minHeight: 150,
    textAlignVertical: 'top',
  },
  validationText: {
    color: '#F44336',
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
  },
  energyOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  energyOption: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  energyOptionSelected: {
    backgroundColor: 'rgba(138, 43, 226, 0.1)',
    borderWidth: 2,
  },
  energyEmoji: {
    marginBottom: 10,
  },
  energyLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.textWhite,
    marginBottom: 5,
  },
  energyDescription: {
    fontSize: 12,
    color: theme.textSecondary,
    textAlign: 'center',
  },
  procrastinationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  procrastinationChip: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  procrastinationChipSelected: {
    backgroundColor: 'rgba(138, 43, 226, 0.1)',
    borderColor: '#8A2BE2',
  },
  procrastinationEmoji: {
    fontSize: 20,
    marginRight: 10,
  },
  procrastinationLabel: {
    fontSize: 14,
    color: theme.textLight,
    flex: 1,
  },
  procrastinationLabelSelected: {
    color: theme.textWhite,
    fontWeight: '600',
  },
  completionContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    marginVertical: 20,
  },
  completionGradient: {
    padding: 30,
    alignItems: 'center',
  },
  completionEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  completionTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.textWhite,
    marginBottom: 15,
    textAlign: 'center',
  },
  completionText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  summaryContainer: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 30,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  summaryLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: 14,
    color: theme.textWhite,
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
    marginLeft: 10,
  },
  readyText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 30,
  },
  backButton: {
    paddingHorizontal: 25,
    paddingVertical: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
  },
  backButtonText: {
    color: theme.textLight,
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    flex: 1,
    marginLeft: 15,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#8A2BE2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  nextButtonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 30,
    alignItems: 'center',
  },
  nextButtonText: {
    color: theme.textWhite,
    fontSize: 18,
    fontWeight: '700',
  },
  stepIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  stepIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 4,
  },
  stepIndicatorActive: {
    backgroundColor: '#8A2BE2',
    transform: [{ scale: 1.2 }],
  },
  skipButton: {
    alignSelf: 'center',
    padding: 10,
  },
  skipButtonText: {
    color: theme.textSecondary,
    fontSize: 14,
  },
});