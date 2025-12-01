import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  FlatList, 
  StyleSheet, 
  TouchableOpacity, 
  Animated,
  Easing,
  Keyboard,
  Dimensions,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView
} from 'react-native';
import { chatWithAI } from '../services/aiService';
import { theme } from '../utils/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const SUGGESTED_QUESTIONS = [
  "How can I improve my focus?",
  "Suggest a productivity technique",
  "I'm feeling overwhelmed, what should I do?",
  "Help me prioritize my tasks",
  "How to overcome procrastination?",
  "Best ways to manage stress at work"
];

const AI_AVATAR = "robot";
const USER_AVATAR = "account";

export default function ChatScreen({ navigation }) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: "Hello! I'm your AI productivity assistant. How can I help you today?",
      sender: 'ai',
      timestamp: new Date().toISOString(),
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const flatListRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    startAnimations();
    
    // Пульсация для привлечения внимания
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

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

  const sendMessage = async (text = message) => {
    if (text.trim()) {
      const userMessage = {
        id: Date.now().toString(),
        text: text,
        sender: 'user',
        timestamp: new Date().toISOString(),
      };
      
      setMessages(prev => [...prev, userMessage]);
      setMessage('');
      setIsTyping(true);
      Keyboard.dismiss();

      // Имитация набора текста AI
      setTimeout(async () => {
        setIsLoading(true);
        try {
          const aiResponseText = await chatWithAI(text);
          
          // Имитация постепенного появления текста AI
          const aiMessage = {
            id: (Date.now() + 1).toString(),
            text: aiResponseText,
            sender: 'ai',
            timestamp: new Date().toISOString(),
          };
          
          setIsTyping(false);
          setIsLoading(false);
          setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
          console.error('Error getting AI response:', error);
          setIsTyping(false);
          setIsLoading(false);
          
          const errorMessage = {
            id: (Date.now() + 2).toString(),
            text: "I apologize, but I'm having trouble connecting right now. Please try again.",
            sender: 'ai',
            timestamp: new Date().toISOString(),
          };
          
          setMessages(prev => [...prev, errorMessage]);
        }
      }, 1000);
    }
  };

  const handleSuggestedQuestion = async (question) => {
    await sendMessage(question);
  };

  const clearChat = () => {
    setMessages([{
      id: '1',
      text: "Hello! I'm your AI productivity assistant. How can I help you today?",
      sender: 'ai',
      timestamp: new Date().toISOString(),
    }]);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessage = (item) => {
    const isUser = item.sender === 'user';
    
    return (
      <Animated.View
        key={item.id}
        style={[
          styles.messageContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <View style={[
          styles.messageWrapper,
          isUser ? styles.userWrapper : styles.aiWrapper
        ]}>
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={isUser ? ['#8A2BE2', '#4B0082'] : ['#4CAF50', '#2E7D32']}
              style={styles.avatarGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Icon name={isUser ? USER_AVATAR : AI_AVATAR} size={20} color={theme.textWhite} />
            </LinearGradient>
          </View>
          
          <View style={[
            styles.messageBubble,
            isUser ? styles.userBubble : styles.aiBubble
          ]}>
            <Text style={[
              styles.messageText,
              isUser ? styles.userText : styles.aiText
            ]}>
              {item.text}
            </Text>
            <Text style={[
              styles.timestamp,
              isUser ? styles.userTimestamp : styles.aiTimestamp
            ]}>
              {formatTime(item.timestamp)}
            </Text>
          </View>
        </View>
      </Animated.View>
    );
  };

  const renderTypingIndicator = () => {
    if (!isTyping && !isLoading) return null;
    
    return (
      <Animated.View 
        style={[
          styles.typingContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <View style={styles.aiWrapper}>
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={['#4CAF50', '#2E7D32']}
              style={styles.avatarGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Icon name={AI_AVATAR} size={20} color={theme.textWhite} />
            </LinearGradient>
          </View>
          
          <View style={[styles.messageBubble, styles.aiBubble]}>
            <View style={styles.typingIndicator}>
              <View style={styles.typingDot} />
              <View style={styles.typingDot} />
              <View style={styles.typingDot} />
            </View>
            <Text style={styles.typingText}>
              {isLoading ? 'Thinking...' : 'AI is typing...'}
            </Text>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View style={{ flex: 1 }}>
          <LinearGradient
            colors={['#0A0A0A', '#1A1A1A']}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <View style={{ flex: 1 }}>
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
              <View style={styles.headerContent}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                  <Icon name="arrow-left" size={24} color={theme.textWhite} />
                </TouchableOpacity>
                <View style={styles.headerLeft}>
                  <LinearGradient
                    colors={['#8A2BE2', '#4B0082']}
                    style={styles.headerIcon}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={styles.headerIconText}>AI</Text>
                  </LinearGradient>
                  <View>
                    <Text style={styles.title}>AI Assistant</Text>
                    <Text style={styles.subtitle}>Your personal productivity coach</Text>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.clearButton}
                  onPress={clearChat}
                >
                  <Text style={styles.clearButtonText}>Clear</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>

            {/* Suggested Questions */}
            {messages.length <= 1 && (
              <Animated.View 
                style={[
                  styles.suggestedContainer,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }]
                  }
                ]}
              >
                <Text style={styles.suggestedTitle}>Quick Questions</Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.suggestedList}
                >
                  {SUGGESTED_QUESTIONS.map((question, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.suggestedChip}
                      onPress={() => handleSuggestedQuestion(question)}
                    >
                      <Text style={styles.suggestedText}>{question}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </Animated.View>
            )}

            {/* Messages List with fixed positioning */}
            <View style={styles.messagesListContainer}>
              <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={({ item }) => renderMessage(item)}
                keyExtractor={(item) => item.id}
                style={styles.messagesContainer}
                contentContainerStyle={styles.messagesContent}
                showsVerticalScrollIndicator={false}
                onContentSizeChange={() => {
                  if (flatListRef.current && messages.length > 0) {
                    requestAnimationFrame(() => {
                      flatListRef.current?.scrollToEnd({ animated: true });
                    });
                  }
                }}
                onLayout={() => {
                  if (flatListRef.current && messages.length > 0) {
                    requestAnimationFrame(() => {
                      flatListRef.current?.scrollToEnd({ animated: false });
                    });
                  }
                }}
                ListFooterComponent={renderTypingIndicator()}
                ListFooterComponentStyle={styles.footerComponent}
                keyboardShouldPersistTaps="handled"
              />
            </View>
          </View>

          {/* Fixed Input Area - всегда внизу */}
          <View style={styles.inputWrapper}>
            <Animated.View style={styles.inputContainer}>
              <LinearGradient
                colors={['rgba(30, 30, 30, 0.95)', 'rgba(40, 40, 40, 0.95)']}
                style={styles.inputBackground}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <TextInput
                  style={styles.input}
                  placeholder="Ask anything about productivity..."
                  placeholderTextColor="#666"
                  value={message}
                  onChangeText={setMessage}
                  multiline
                  maxLength={500}
                  onSubmitEditing={() => sendMessage()}
                  returnKeyType="send"
                />
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <TouchableOpacity
                    style={[
                      styles.sendButton,
                      !message.trim() && styles.sendButtonDisabled
                    ]}
                    onPress={() => sendMessage()}
                    disabled={!message.trim() || isLoading}
                  >
                    <LinearGradient
                      colors={message.trim() ? ['#8A2BE2', '#4B0082'] : ['#666', '#888']}
                      style={styles.sendButtonGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <Icon name="send" size={20} color={theme.textWhite} />
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>
              </LinearGradient>
              
              {/* Character Count */}
              {message.length > 0 && (
                <Text style={styles.charCount}>
                  {message.length}/500
                </Text>
              )}
            </Animated.View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  background: {
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
    shadowColor: '#8A2BE2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  headerIconText: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.textWhite,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  clearButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: 'rgba(244, 67, 54, 0.2)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(244, 67, 54, 0.3)',
  },
  clearButtonText: {
    color: '#F44336',
    fontSize: 14,
    fontWeight: '600',
  },
  suggestedContainer: {
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 15,
  },
  suggestedTitle: {
    fontSize: 14,
    color: theme.textSecondary,
    marginBottom: 10,
    fontWeight: '600',
  },
  suggestedList: {
    paddingRight: 20,
  },
  suggestedChip: {
    backgroundColor: 'rgba(138, 43, 226, 0.1)',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'rgba(138, 43, 226, 0.3)',
  },
  suggestedText: {
    color: '#8A2BE2',
    fontSize: 12,
    fontWeight: '500',
  },
  messagesListContainer: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingTop: 10,
    paddingBottom: 120, // Отступ для фиксированного инпута
    paddingHorizontal: 10,
  },
  footerComponent: {
    marginBottom: 10,
  },
  messageContainer: {
    marginBottom: 15,
  },
  messageWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginHorizontal: 10,
  },
  userWrapper: {
    flexDirection: 'row-reverse',
  },
  aiWrapper: {
    flexDirection: 'row',
  },
  avatarContainer: {
    marginHorizontal: 10,
  },
  avatarGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  messageBubble: {
    maxWidth: '70%',
    padding: 15,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  userBubble: {
    backgroundColor: '#8A2BE2',
    borderTopRightRadius: 5,
    marginRight: 10,
  },
  aiBubble: {
    backgroundColor: theme.darkGray,
    borderTopLeftRadius: 5,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
    marginLeft: 10,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  userText: {
    color: theme.textWhite,
  },
  aiText: {
    color: theme.textLight,
  },
  timestamp: {
    fontSize: 10,
    marginTop: 8,
    opacity: 0.7,
  },
  userTimestamp: {
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'right',
  },
  aiTimestamp: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
  typingContainer: {
    marginHorizontal: 10,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: 6,
    opacity: 0.6,
  },
  typingText: {
    fontSize: 12,
    color: '#4CAF50',
    fontStyle: 'italic',
  },
  inputWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    backgroundColor: '#0A0A0A',
  },
  inputContainer: {
    width: '100%',
  },
  inputBackground: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 10,
  },
  input: {
    flex: 1,
    color: theme.textWhite,
    fontSize: 16,
    maxHeight: 100,
    minHeight: 50,
    paddingVertical: 12,
    paddingRight: 10,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendButtonGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonText: {
    fontSize: 20,
    color: theme.textWhite,
    fontWeight: 'bold',
  },
  charCount: {
    fontSize: 10,
    color: theme.textSecondary,
    textAlign: 'right',
    marginTop: 5,
    marginRight: 10,
  },
});