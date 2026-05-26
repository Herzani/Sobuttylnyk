import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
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
  getDoc,
  onSnapshot,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';

const ChatScreen = ({ navigation }) => {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const auth = getAuth();
  const db = getFirestore();

  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = async () => {
    try {
      const currentUserId = auth.currentUser.uid;
      const q = query(
        collection(db, 'chats'),
        where('participants', 'array-contains', currentUserId)
      );

      const unsubscribe = onSnapshot(q, async (snapshot) => {
        const chatsData = [];

        for (const docSnap of snapshot.docs) {
          const chatData = docSnap.data();
          const otherUserId = chatData.participants.find(
            (id) => id !== currentUserId
          );

          if (otherUserId) {
            const userDoc = await getDoc(doc(db, 'users', otherUserId));
            const userData = userDoc.data();

            chatsData.push({
              id: docSnap.id,
              ...chatData,
              otherUser: userData,
              otherUserId,
            });
          }
        }

        chatsData.sort(
          (a, b) => b.lastMessageTime?.toDate?.() - a.lastMessageTime?.toDate?.()
        );

        setChats(chatsData);
        setLoading(false);
      });

      return unsubscribe;
    } catch (error) {
      console.error('Error loading chats:', error);
      setLoading(false);
    }
  };

  const renderChatItem = ({ item }) => {
    const lastMessageTime = item.lastMessageTime?.toDate?.();
    const timeString = lastMessageTime
      ? getTimeString(lastMessageTime)
      : '';

    return (
      <TouchableOpacity
        style={styles.chatItem}
        onPress={() =>
          navigation.navigate('ChatDetail', {
            chatId: item.id,
            otherUser: item.otherUser,
          })
        }
      >
        {item.otherUser?.photoURL ? (
          <Image
            source={{ uri: item.otherUser.photoURL }}
            style={styles.avatar}
          />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="person" size={30} color="#999" />
          </View>
        )}

        <View style={styles.chatInfo}>
          <Text style={styles.chatName}>{item.otherUser?.name || 'User'}</Text>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {item.lastMessage || 'Start a conversation...'}
          </Text>
        </View>

        <Text style={styles.timeString}>{timeString}</Text>
      </TouchableOpacity>
    );
  };

  const getTimeString = (date) => {
    const now = new Date();
    const diffInSeconds = (now - date) / 1000;

    if (diffInSeconds < 60) return 'now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 604800)
      return `${Math.floor(diffInSeconds / 86400)}d`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

  if (chats.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>💬</Text>
          <Text style={styles.emptyText}>No messages yet</Text>
          <Text style={styles.emptySubtext}>
            Start swiping and matching to begin chatting!
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={chats}
        renderItem={renderChatItem}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  chatItem: {
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e0e0e0',
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatInfo: {
    flex: 1,
    marginLeft: 15,
  },
  chatName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  lastMessage: {
    fontSize: 14,
    color: '#999',
  },
  timeString: {
    fontSize: 12,
    color: '#ccc',
  },
  separator: {
    height: 1,
    backgroundColor: '#f0f0f0',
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
  },
});

export default ChatScreen;