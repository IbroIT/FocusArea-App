import React, { useEffect, useRef } from 'react';
import { View, Image, Animated, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SplashScreen = () => {
  const navigation = useRef(useNavigation()).current;
  
  // Анимация для логотипа
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  
  // Анимация для текста
  const textFadeAnim = useRef(new Animated.Value(0)).current;
  const textScaleAnim = useRef(new Animated.Value(0.8)).current;
  const textSlideAnim = useRef(new Animated.Value(50)).current;
  
  // Эффекты частиц
  const particleAnim1 = useRef(new Animated.Value(0)).current;
  const particleAnim2 = useRef(new Animated.Value(0)).current;
  const particleAnim3 = useRef(new Animated.Value(0)).current;
  
  // Дополнительная анимация для пульсации
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const checkAndNavigate = async () => {
      const userData = await AsyncStorage.getItem('userData');
      let isOnboarded = false;
      if (userData) {
        const parsed = JSON.parse(userData);
        isOnboarded = parsed.onboarded || false;
      }

      // Последовательность с небольшой задержкой для каждого этапа
      Animated.sequence([
        // Небольшая начальная пауза (50ms)
        Animated.delay(50),
        
        // Шаг 1: Логотип появляется
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600, // Немного медленнее
            useNativeDriver: true,
          }),
          
          Animated.spring(scaleAnim, {
            toValue: 1.2,
            friction: 4, // Меньше трения для плавности
            tension: 100,
            useNativeDriver: true,
          }),
          
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 800, // Немного медленнее
            useNativeDriver: true,
          }),

          // Частицы появляются
          Animated.timing(particleAnim1, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          
          Animated.timing(particleAnim2, {
            toValue: 1,
            duration: 500,
            delay: 80,
            useNativeDriver: true,
          }),
          
          Animated.timing(particleAnim3, {
            toValue: 1,
            duration: 500,
            delay: 160,
            useNativeDriver: true,
          }),
        ]),

        // Небольшая пауза перед текстом (100ms)
        Animated.delay(100),

        // Шаг 2: Текст появляется
        Animated.parallel([
          Animated.timing(textFadeAnim, {
            toValue: 1,
            duration: 600, // Немного медленнее
            useNativeDriver: true,
          }),
          
          Animated.spring(textScaleAnim, {
            toValue: 1,
            friction: 5,
            tension: 100,
            useNativeDriver: true,
          }),
          
          Animated.timing(textSlideAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),

        // Пауза перед пульсацией (150ms)
        Animated.delay(150),

        // Шаг 3: Легкая пульсация логотипа
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.05,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
          ]),
          { iterations: 2 }
        ),

        // Финальная пауза (400ms)
        Animated.delay(400),

      ]).start(() => {
        // Задержка перед переходом
        setTimeout(() => {
          navigation.replace(isOnboarded ? 'Home' : 'Onboarding');
        }, 500); // Увеличена задержка
      });
    };

    checkAndNavigate();
  }, []);

  // Интерполяции для вращения
  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Комбинированная трансформация для пульсации
  const logoTransform = [
    { scale: Animated.multiply(scaleAnim, pulseAnim) },
    { rotate: rotateInterpolate }
  ];

  // Стили для частиц
  const particleStyle1 = {
    opacity: particleAnim1,
    transform: [
      { scale: particleAnim1.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 1]
      })},
      { translateX: particleAnim1.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 30]
      })},
      { translateY: particleAnim1.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -20]
      })},
    ],
  };

  const particleStyle2 = {
    opacity: particleAnim2,
    transform: [
      { scale: particleAnim2.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0.8]
      })},
      { translateX: particleAnim2.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -40]
      })},
    ],
  };

  const particleStyle3 = {
    opacity: particleAnim3,
    transform: [
      { scale: particleAnim3.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0.6]
      })},
      { translateY: particleAnim3.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 30]
      })},
    ],
  };

  return (
    <View style={styles.container}>
      {/* Частицы для фона */}
      <Animated.View style={[styles.particle, styles.particle1, particleStyle1]} />
      <Animated.View style={[styles.particle, styles.particle2, particleStyle2]} />
      <Animated.View style={[styles.particle, styles.particle3, particleStyle3]} />

      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: logoTransform,
          },
        ]}
      >
        <Image 
          source={require('../assets/Focusarea.png')} 
          style={styles.logo} 
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.textContainer,
          {
            opacity: textFadeAnim,
            transform: [
              { scale: textScaleAnim },
              { translateY: textSlideAnim }
            ],
          },
        ]}
      >
        <Text style={styles.title}>FOCUS AREA</Text>
        <Animated.View style={[styles.underline, { opacity: textFadeAnim }]} />
        <Text style={styles.subtitle}>Concentrate on what matters</Text>
      </Animated.View>

      {/* Индикатор загрузки - медленнее */}
      <Animated.View style={styles.loadingContainer}>
        <Animated.View 
          style={[
            styles.loadingBar,
            {
              transform: [{
                scaleX: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 1]
                })
              }],
              opacity: Animated.add(fadeAnim, textFadeAnim).interpolate({
                inputRange: [0, 2],
                outputRange: [0, 1]
              })
            }
          ]} 
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0b0b1a',
    overflow: 'hidden',
  },
  logoContainer: {
    marginBottom: 30,
  },
  logo: {
    width: 180,
    height: 180,
    resizeMode: 'contain',
    shadowColor: '#00ffaa',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
  },
  textContainer: {
    alignItems: 'center',
    marginTop: 25,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 4,
    textShadowColor: 'rgba(0, 255, 170, 0.7)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#A0A0C0',
    letterSpacing: 2,
    marginTop: 12,
    opacity: 0.9,
  },
  underline: {
    width: 120,
    height: 3,
    backgroundColor: '#00ffaa',
    borderRadius: 2,
    shadowColor: '#00ffaa',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 60,
    width: 200,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  loadingBar: {
    width: '100%',
    height: '100%',
    backgroundColor: '#00ffaa',
    borderRadius: 2,
    transformOrigin: 'left',
  },
  particle: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 255, 170, 0.15)',
    borderRadius: 50,
  },
  particle1: {
    width: 20,
    height: 20,
    top: '30%',
    left: '20%',
  },
  particle2: {
    width: 15,
    height: 15,
    top: '60%',
    right: '25%',
    backgroundColor: 'rgba(100, 150, 255, 0.15)',
  },
  particle3: {
    width: 25,
    height: 25,
    bottom: '40%',
    left: '30%',
    backgroundColor: 'rgba(255, 100, 200, 0.15)',
  },
});

export default SplashScreen;