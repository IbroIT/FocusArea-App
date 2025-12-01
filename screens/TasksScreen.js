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
  Alert,
  Dimensions,
  PanResponder
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTaskRecommendations } from '../services/aiService';
import { theme } from '../utils/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

const { width } = Dimensions.get('window');

export default function TasksScreen({ navigation }) {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [steps, setSteps] = useState([]);
  const [showSteps, setShowSteps] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'
  const [showAddForm, setShowAddForm] = useState(false);
  const [taskDate, setTaskDate] = useState('');
  const [taskTime, setTaskTime] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [tempDate, setTempDate] = useState(new Date());
  const [tempTime, setTempTime] = useState(new Date());

  // Анимационные значения
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const deleteOpacityAnim = useRef({}).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const breakdownAnim = useRef(new Animated.Value(30)).current;

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setTempDate(selectedDate);
      setTaskDate(selectedDate.toISOString().split('T')[0]);
    }
  };

  const onTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      setTempTime(selectedTime);
      setTaskTime(selectedTime.toTimeString().split(' ')[0].substring(0, 5));
    }
  };

  useEffect(() => {
    loadTasks();
    startAnimations();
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

  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem('tasks');
      if (storedTasks) {
        const parsedTasks = JSON.parse(storedTasks);
        setTasks(parsedTasks);
        // Initialize animation values for loaded tasks
        parsedTasks.forEach(task => {
          if (!deleteOpacityAnim[task.id]) {
            deleteOpacityAnim[task.id] = new Animated.Value(1);
          }
        });
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const saveTasks = async (newTasks) => {
    setTasks(newTasks);
    await AsyncStorage.setItem('tasks', JSON.stringify(newTasks));
  };

  const addTask = async () => {
    if (task.trim()) {
      const newTask = {
        id: Date.now().toString(),
        text: task,
        completed: false,
        createdAt: new Date().toISOString(),
        priority: 'medium',
        reminderDate: taskDate,
        reminderTime: taskTime,
      };
      
      const newTasks = [...tasks, newTask];
      await saveTasks(newTasks);
      setTask('');
      setTaskDate('');
      setTaskTime('');
      setShowAddForm(false);
      Keyboard.dismiss();
      
      deleteOpacityAnim[newTask.id] = new Animated.Value(1);
    }
  };

  const toggleTask = async (id) => {
    const newTasks = tasks.map(t => {
      if (t.id === id) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });
    
    await saveTasks(newTasks);
    
    // Анимация завершения
    if (!tasks.find(t => t.id === id)?.completed) {
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const deleteTask = async (id) => {
    Animated.timing(deleteOpacityAnim[id], {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(async () => {
      const newTasks = tasks.filter(t => t.id !== id);
      await saveTasks(newTasks);
      delete deleteOpacityAnim[id];
    });
  };

  const breakDownTask = async (taskItem) => {
    setIsLoading(true);
    try {
      const taskSteps = await getTaskRecommendations(taskItem.text);
      setSteps(taskSteps);
      setSelectedTask(taskItem);
      setShowSteps(true);
      
      // Анимация открытия шагов
      Animated.spring(breakdownAnim, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }).start();
    } catch (error) {
      Alert.alert('Error', 'Failed to get task recommendations');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const priorityColors = {
    high: '#FF6B6B',
    medium: '#FFA726',
    low: '#4CAF50'
  };

  const renderTask = ({ item, index }) => {
    if (!deleteOpacityAnim[item.id]) {
      deleteOpacityAnim[item.id] = new Animated.Value(1);
    }

    return (
      <Animated.View
        style={[
          styles.taskCard,
          {
            opacity: Animated.multiply(fadeAnim, deleteOpacityAnim[item.id]),
            transform: [
              { translateY: slideAnim }
            ],
            marginBottom: 10,
          }
        ]}
      >
        <LinearGradient
          colors={item.completed ? 
            ['rgba(0, 250, 154, 0.1)', 'rgba(0, 250, 154, 0.05)'] : 
            ['rgba(30, 30, 30, 1)', 'rgba(40, 40, 40, 1)']
          }
          style={styles.taskGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.taskContent}>
            <TouchableOpacity
              style={styles.taskTouchable}
              onPress={() => toggleTask(item.id)}
              activeOpacity={0.7}
            >
              <View style={styles.taskLeft}>
                <View style={[
                  styles.priorityDot,
                  { backgroundColor: priorityColors[item.priority] }
                ]} />
                
                <View style={styles.checkboxContainer}>
                  <Animated.View style={[
                    styles.checkbox,
                    item.completed && styles.checkboxCompleted,
                    {
                      transform: [{
                        rotate: rotateAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0deg', '360deg']
                        })
                      }]
                    }
                  ]}>
                    {item.completed && <Icon name="check" size={14} color={theme.textWhite} />}
                  </Animated.View>
                </View>
                
                <View style={styles.taskTextContainer}>
                  <Text style={[
                    styles.taskText,
                    item.completed && styles.completed
                  ]}>
                    {item.text}
                  </Text>
                  <View style={styles.taskMeta}>
                    <Text style={styles.taskDate}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
            
            <View style={styles.taskActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => breakDownTask(item)}
              >
                <Icon name="lightning-bolt" size={20} color="#FFD700" />
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => deleteTask(item.id)}
              >
                <Icon name="delete" size={20} color="#FF6B6B" />
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#0A0A0A', '#1A1A1A']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Icon name="arrow-left" size={24} color={theme.textWhite} />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Tasks</Text>
            <Text style={styles.subtitle}>Manage your productivity</Text>
          </View>
        </View>
        
        {/* Progress Stats */}
        <View style={styles.progressContainer}>
          <View style={styles.progressStats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{totalTasks}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{completedTasks}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{Math.round(progress)}%</Text>
              <Text style={styles.statLabel}>Progress</Text>
            </View>
          </View>
          
          <View style={styles.progressBar}>
            <Animated.View 
              style={[
                styles.progressFill,
                { width: `${progress}%` }
              ]} 
            />
          </View>
        </View>
      </LinearGradient>

      {/* Add Task Section */}
      {showAddForm ? (
        <Animated.View 
          style={[
            styles.addFormContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <TextInput
            style={styles.input}
            placeholder="What needs to be done?"
            placeholderTextColor="#666"
            value={task}
            onChangeText={setTask}
            onSubmitEditing={addTask}
          />
          <TouchableOpacity
            style={styles.input}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={{ color: taskDate ? theme.textWhite : '#666', fontSize: 16 }}>
              {taskDate || 'Select reminder date'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.input}
            onPress={() => setShowTimePicker(true)}
          >
            <Text style={{ color: taskTime ? theme.textWhite : '#666', fontSize: 16 }}>
              {taskTime || 'Select reminder time'}
            </Text>
          </TouchableOpacity>
          <View style={styles.formButtons}>
            <TouchableOpacity
              style={[styles.formButton, styles.cancelButton]}
              onPress={() => {
                setShowAddForm(false);
                setTask('');
                setTaskDate('');
                setTaskTime('');
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.formButton, styles.addButton]}
              onPress={addTask}
              disabled={!task.trim()}
            >
              <LinearGradient
                colors={task.trim() ? ['#8A2BE2', '#4B0082'] : ['#666', '#888']}
                style={styles.addButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.addButtonText}>Add Task</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          {showDatePicker && (
            <DateTimePicker
              value={tempDate}
              mode="date"
              display="default"
              onChange={onDateChange}
            />
          )}
          {showTimePicker && (
            <DateTimePicker
              value={tempTime}
              mode="time"
              display="default"
              onChange={onTimeChange}
            />
          )}
        </Animated.View>
      ) : (
        <Animated.View 
          style={[
            styles.addButtonContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <TouchableOpacity
            style={styles.bigAddButton}
            onPress={() => setShowAddForm(true)}
          >
            <LinearGradient
              colors={['#8A2BE2', '#4B0082']}
              style={styles.bigAddButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Icon name="plus" size={24} color={theme.textWhite} />
              <Text style={styles.bigAddButtonText}>Add New Task</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Filters */}
      <View style={styles.filters}>
        {['all', 'active', 'completed'].map((filterType) => (
          <TouchableOpacity
            key={filterType}
            style={[
              styles.filterButton,
              filter === filterType && styles.filterButtonActive
            ]}
            onPress={() => setFilter(filterType)}
          >
            <Text style={[
              styles.filterText,
              filter === filterType && styles.filterTextActive
            ]}>
              {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tasks List */}
      {filteredTasks.length > 0 ? (
        <FlatList
          style={{flex: 1}}
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          renderItem={renderTask}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <Animated.View 
          style={[
            styles.emptyState,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <Icon name="clipboard-list-outline" size={64} color="#666" style={{opacity: 0.5, marginBottom: 20}} />
          <Text style={styles.emptyTitle}>No tasks found</Text>
          <Text style={styles.emptyText}>
            {filter === 'completed' 
              ? 'Complete some tasks to see them here!'
              : 'Add a task to get started!'}
          </Text>
        </Animated.View>
      )}

      {/* AI Breakdown */}
      {showSteps && selectedTask && (
        <Animated.View 
          style={[
            styles.stepsContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: breakdownAnim }]
            }
          ]}
        >
          <LinearGradient
            colors={['rgba(138, 43, 226, 0.1)', 'rgba(138, 43, 226, 0.05)']}
            style={styles.stepsGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.stepsHeader}>
              <Text style={styles.stepsTitle}>
                <Icon name="robot" size={18} color="#8A2BE2" />
                AI Breakdown: {selectedTask.text}
              </Text>
              <TouchableOpacity onPress={() => setShowSteps(false)}>
                <Icon name="close" size={20} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>
            
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>AI is analyzing your task...</Text>
              </View>
            ) : (
              <>
                {steps.map((step, index) => (
                  <View key={index} style={styles.stepItem}>
                    <View style={styles.stepNumber}>
                      <Text style={styles.stepNumberText}>{index + 1}</Text>
                    </View>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                ))}
                <TouchableOpacity 
                  style={styles.startButton}
                  onPress={() => {
                    setShowSteps(false);
                    navigation.navigate('Focus');
                  }}
                >
                  <Text style={styles.startButtonText}>Start Working →</Text>
                </TouchableOpacity>
              </>
            )}
          </LinearGradient>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.primary,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    padding: 10,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: theme.textWhite,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: theme.textSecondary,
    marginBottom: 0,
  },
  progressContainer: {
    marginTop: 10,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.textWhite,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#00FA9A',
    borderRadius: 3,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 20,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: theme.darkGray,
    borderRadius: 15,
    paddingHorizontal: 20,
    paddingVertical: 15,
    color: theme.textWhite,
    fontSize: 16,
    borderWidth: 1,
    borderColor: theme.midGray,
    marginRight: 10,
  },
  addButton: {
    borderRadius: 15,
    overflow: 'hidden',
  },
  addButtonGradient: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 16,
    color: theme.textWhite,
    fontWeight: '600',
  },
  addFormContainer: {
    padding: 20,
  },
  addButtonContainer: {
    padding: 20,
  },
  bigAddButton: {
    borderRadius: 15,
    overflow: 'hidden',
  },
  bigAddButtonGradient: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  bigAddButtonText: {
    fontSize: 18,
    color: theme.textWhite,
    fontWeight: '600',
    marginLeft: 10,
  },
  formButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  formButton: {
    flex: 1,
    borderRadius: 15,
    overflow: 'hidden',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: theme.midGray,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: theme.textWhite,
    fontWeight: '600',
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  filterButtonActive: {
    backgroundColor: '#8A2BE2',
  },
  filterText: {
    color: theme.textLight,
    fontSize: 14,
    fontWeight: '500',
  },
  filterTextActive: {
    color: theme.textWhite,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  taskCard: {
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  taskGradient: {
    padding: 15,
  },
  taskContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  taskTouchable: {
    flex: 1,
  },
  taskLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  checkboxContainer: {
    marginRight: 15,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.midGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxCompleted: {
    backgroundColor: '#00FA9A',
    borderColor: '#00FA9A',
  },
  taskTextContainer: {
    flex: 1,
  },
  taskText: {
    fontSize: 16,
    color: theme.textWhite,
    marginBottom: 4,
  },
  completed: {
    textDecorationLine: 'line-through',
    color: '#666',
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskDate: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  taskActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 10,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    color: theme.textWhite,
    marginBottom: 10,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
    color: theme.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  stepsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.darkGray,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 10,
  },
  stepsGradient: {
    borderRadius: 15,
    padding: 20,
  },
  stepsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  stepsTitle: {
    fontSize: 18,
    color: theme.textWhite,
    fontWeight: '600',
    flex: 1,
  },
  loadingContainer: {
    padding: 30,
    alignItems: 'center',
  },
  loadingText: {
    color: theme.textLight,
    fontSize: 16,
    textAlign: 'center',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(138, 43, 226, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    color: '#8A2BE2',
    fontSize: 12,
    fontWeight: '600',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: theme.textLight,
    lineHeight: 20,
  },
  startButton: {
    backgroundColor: '#8A2BE2',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  startButtonText: {
    color: theme.textWhite,
    fontSize: 16,
    fontWeight: '600',
  },
});