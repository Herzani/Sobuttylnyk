import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  query, 
  where, 
  getDocs,
  doc,
  updateDoc,
  arrayUnion,
  getDoc,
  setDoc,
} from 'firebase/firestore';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

const SWIPE_THRESHOLD = 120;
const SWIPE_OUT_DURATION = 250;

const ACTIVITY_TYPES = [
  { id: 'drinking', name: '🍺 Drinking', color: '#FFD700' },
  { id: 'party', name: '🎉 Party', color: '#FF1493' },
  { id: 'picnic', name: '🧺 Picnic', color: '#32CD32' },
  { id: 'karaoke', name: '🎤 Karaoke', color: '#9370DB' },
  { id: 'clubbing', name: '🎵 Clubbing', color: '#FF6347' },
  { id: 'barbecue', name: '🔥 BBQ', color: '#FF8C00' },
  { id: 'hiking', name: '🥾 Hiking', color: '#8B4513' },
  { id: 'sports', name: '⚽ Sports', color: '#4169E1' },
];

const SwipeScreen = ({ navigation }) => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedActivities, setSelectedActivities] = useState([]);
  const auth = getAuth();
  const db = getFirestore();

  const swipeX = React.useRef(new Animated.Value(0)).current;
  const swipeY = React.useRef(new Animated.Value(0)).current;

  const panResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (event, gestureState) => {
        swipeX.setValue(gestureState.dx);
        swipeY.setValue(gestureState.dy);
      },
      onPanResponderRelease: (event, gestureState) => {
        if (gestureState.dx > SWIPE_THRESHOLD) {
          forceSwipe('right');
        } else if (gestureState.dx < -SWIPE_THRESHOLD) {
          forceSwipe('left');
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  useEffect(() => {
    loadUserLocation();
    loadCards();
  }, [selectedActivities]);

  const loadUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        
        const userRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userRef, {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          location: `${location.coords.latitude},${location.coords.longitude}`,
        });
      }
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const loadCards = async () => {
    setLoading(true);
    try {
      const currentUserDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
      const currentUserData = currentUserDoc.data();
      const currentUserLikes = currentUserData.likes || [];
      const currentUserDislikes = currentUserData.dislikes || [];

      let q;
      if (selectedActivities.length > 0) {
        q = query(
          collection(db, 'users'),
          where('activities', 'array-contains-any', selectedActivities)
        );
      } else {
        q = query(collection(db, 'users'));
      }

      const snapshot = await getDocs(q);
      let users = [];

      snapshot.forEach((docSnap) => {
        const user = docSnap.data();
        if (
          user.uid !== auth.currentUser.uid &&
          !currentUserLikes.includes(user.uid) &&
          !currentUserDislikes.includes(user.uid)
        ) {
          users.push(user);
        }
      });

      setCards(users);
      setCurrentIndex(0);
    } catch (error) {
      Alert.alert('Error', 'Failed to load profiles');
      console.error('Error loading cards:', error);
    } finally {
      setLoading(false);
    }
  };

  const forceSwipe = async (direction) => {
    const x = direction === 'right' ? 500 : -500;
    Animated.timing(swipeX, {
      toValue: x,
      duration: SWIPE_OUT_DURATION,
      useNativeDriver: false,
    }).start(() => onSwipeComplete(direction));
  };

  const onSwipeComplete = async (direction) => {
    const likedUser = cards[currentIndex];
    const currentUserRef = doc(db, 'users', auth.currentUser.uid);

    if (direction === 'right') {
      try {
        await updateDoc(currentUserRef, {
          likes: arrayUnion(likedUser.uid),
        });

        const likedUserDoc = await getDoc(doc(db, 'users', likedUser.uid));
        const likedUserData = likedUserDoc.data();
        
        if (likedUserData.likes && likedUserData.likes.includes(auth.currentUser.uid)) {
          Alert.alert('🎉 It\'s a Match!', `You and ${likedUser.name} matched!`);
          
          const chatId = `${auth.currentUser.uid}_${likedUser.uid}`;
          const db = getFirestore();
          await setDoc(doc(db, 'chats', chatId), {
            participants: [auth.currentUser.uid, likedUser.uid],
            lastMessage: '',
            lastMessageTime: new Date(),
            createdAt: new Date(),
          });
        }
      } catch (error) {
        console.error('Error liking user:', error);
      }
    } else {
      try {
        await updateDoc(currentUserRef, {
          dislikes: arrayUnion(likedUser.uid),
        });
      } catch (error) {
        console.error('Error disliking user:', error);
      }
    }

    swipeX.setValue(0);
    swipeY.setValue(0);
    setCurrentIndex((prevIndex) => prevIndex + 1);
  };

  const resetPosition = () => {
    Animated.spring(swipeX, {
      toValue: 0,
      useNativeDriver: false,
    }).start();
    Animated.spring(swipeY, {
      toValue: 0,
      useNativeDriver: false,
    }).start();
  };

  const toggleActivity = (activityId) => {
    setSelectedActivities((prev) => {
      if (prev.includes(activityId)) {
        return prev.filter((id) => id !== activityId);
      }
      return [...prev, activityId];
    });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

  if (currentIndex >= cards.length) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>😴</Text>
          <Text style={styles.emptyText}>No more profiles</Text>
          <Text style={styles.emptySubtext}>Come back later for more matches!</Text>
          <TouchableOpacity 
            style={styles.reloadButton}
            onPress={loadCards}
          >
            <Text style={styles.reloadButtonText}>Reload Profiles</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const currentCard = cards[currentIndex];
  const rotateZ = swipeX.interpolate({
    inputRange: [-200, 0, 200],
    outputRange: ['-30deg', '0deg', '30deg'],
  });

  const animatedStyle = {
    transform: [{ rotateZ }, { translateX: swipeX }, { translateY: swipeY }],
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.activityFilter}
        contentContainerStyle={styles.activityFilterContent}
      >
        {ACTIVITY_TYPES.map((activity) => (
          <TouchableOpacity
            key={activity.id}
            style={[
              styles.activityTag,
              selectedActivities.includes(activity.id) && {
                backgroundColor: activity.color,
              },
            ]}
            onPress={() => toggleActivity(activity.id)}
          >
            <Text
              style={[
                styles.activityTagText,
                selectedActivities.includes(activity.id) && {
                  color: '#fff',
                  fontWeight: 'bold',
                },
              ]}
            >
              {activity.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.cardContainer}>
        {currentCard && (
          <Animated.View
            style={[styles.card, animatedStyle]}
            {...panResponder.panHandlers}
          >
            {currentCard.photoURL && (
              <Image
                source={{ uri: currentCard.photoURL }}
                style={styles.cardImage}
              />
            )}
            <View style={styles.cardContent}>
              <Text style={styles.cardName}>
                {currentCard.name}, {currentCard.age || 'N/A'}
              </Text>
              <Text style={styles.cardBio}>{currentCard.bio || 'No bio'}</Text>
              <View style={styles.cardActivities}>
                {currentCard.activities && currentCard.activities.slice(0, 3).map((actId) => {
                  const activity = ACTIVITY_TYPES.find((a) => a.id === actId);
                  return (
                    <View
                      key={actId}
                      style={[
                        styles.activityBadge,
                        { backgroundColor: activity?.color },
                      ]}
                    >
                      <Text style={styles.activityBadgeText}>
                        {activity?.name}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </Animated.View>
        )}
      </View>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={styles.dislikeButton}
          onPress={() => forceSwipe('left')}
        >
          <Ionicons name="close" size={40} color="#FF6B6B" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.likeButton}
          onPress={() => forceSwipe('right')}
        >
          <Ionicons name="heart" size={40} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  activityFilter: {
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  activityFilterContent: {
    paddingHorizontal: 10,
    gap: 10,
  },
  activityTag: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  activityTagText: {
    fontSize: 13,
    color: '#666',
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    height: 500,
    backgroundColor: '#fff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: 350,
    backgroundColor: '#e0e0e0',
  },
  cardContent: {
    flex: 1,
    padding: 15,
    justifyContent: 'space-between',
  },
  cardName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  cardBio: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  cardActivities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  activityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  activityBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    paddingHorizontal: 20,
    gap: 20,
  },
  likeButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
  },
  dislikeButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#999',
    marginBottom: 30,
  },
  reloadButton: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    backgroundColor: '#FF6B6B',
    borderRadius: 25,
  },
  reloadButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default SwipeScreen;