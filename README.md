
# 🍺 Sobuttylnyk - Find Your Squad!

A social app for finding people to hang out with - perfect for drinking, partying, picnicking, and more!

## Features

✨ **Core Features:**
- 🔥 **Swipe System** - Tinder-like card swiping to match with people
- 💬 **Real-time Chat** - Message matched users instantly
- 📍 **Geolocation** - Find people nearby and see distance
- 🎉 **Activity Filters** - Filter by interests (drinking, parties, picnics, karaoke, etc.)
- 👤 **User Profiles** - Create detailed profiles with bio and interests
- ❤️ **Matching System** - Mutual likes create instant connections

## Tech Stack

- **Frontend**: React Native + Expo
- **Backend**: Firebase (Auth, Firestore, Real-time Database)
- **Location**: Expo Location API
- **Navigation**: React Navigation
- **UI**: Native Components + Ionicons

## Project Structure

```
src/
├── screens/
│   ├── LoginScreen.js          # User authentication
│   ├── SignupScreen.js         # New account creation
│   ├── SwipeScreen.js          # Main swiping interface
│   ├── ChatScreen.js           # List of conversations
│   ├── ChatDetailScreen.js     # Individual chat
│   ├── ProfileScreen.js        # User profile view
│   └── EditProfileScreen.js    # Edit profile
├── components/                  # Reusable components
└── utils/                       # Helper functions
```

## Getting Started

### Prerequisites
- Node.js & npm
- Expo CLI: `npm install -g expo-cli`
- Firebase account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Herzani/Sobuttylnyk.git
   cd Sobuttylnyk
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**
   - Create a project on [Firebase Console](https://console.firebase.google.com)
   - Get your credentials and update in `App.js`:
   ```javascript
   const firebaseConfig = {
     apiKey: 'YOUR_API_KEY',
     authDomain: 'YOUR_AUTH_DOMAIN',
     projectId: 'YOUR_PROJECT_ID',
     storageBucket: 'YOUR_STORAGE_BUCKET',
     messagingSenderId: 'YOUR_MESSAGING_ID',
     appId: 'YOUR_APP_ID',
   };
   ```

4. **Set up Firestore Collections**
   - Create `users` collection
   - Create `chats` collection with `messages` subcollection

5. **Start the app**
   ```bash
   npm start
   ```

6. **Open in mobile or emulator**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo app on physical device

## Available Activities

- 🍺 Drinking
- 🎉 Party
- 🧺 Picnic
- 🎤 Karaoke
- 🎵 Clubbing
- 🔥 BBQ
- 🥾 Hiking
- ⚽ Sports

## Features in Detail

### 1. Swipe System
- View user cards with photo, name, age, bio, and interests
- Swipe right to like ❤️
- Swipe left to pass 👋
- Filter by activity interests
- Automatic matching when both users like each other

### 2. Chat & Messaging
- Real-time messaging with matched users
- Automatic chat creation on mutual match
- Message timestamps
- Last message preview in chat list

### 3. Geolocation
- Automatic location tracking
- Display nearby users
- Privacy-respecting location sharing

### 4. User Profiles
- Edit name, age, bio
- Select up to 8 activity interests
- View profile statistics
- See who liked you

## Authentication

- Email/Password authentication via Firebase
- Secure password requirements (6+ characters)
- Profile creation on signup

## Database Schema

### Users Collection
```javascript
{
  uid: string,
  name: string,
  email: string,
  age: number,
  bio: string,
  photoURL: string,
  location: string,
  latitude: number,
  longitude: number,
  activities: string[],
  likes: string[],
  dislikes: string[],
  createdAt: timestamp
}
```

### Chats Collection
```javascript
{
  participants: string[],
  lastMessage: string,
  lastMessageTime: timestamp,
  createdAt: timestamp,
  messages: {
    text: string,
    senderId: string,
    senderName: string,
    timestamp: timestamp
  }
}
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Roadmap

- [ ] Photo upload functionality
- [ ] Video profiles
- [ ] Group chat support
- [ ] Event creation
- [ ] Push notifications
- [ ] Premium features (super likes, etc.)
- [ ] Social media login
- [ ] Safety features (reporting, blocking)

## Known Issues

- Photo upload needs implementation
- Add more robust error handling
- Implement rate limiting on swipes

## License

MIT License - feel free to use this project for any purpose

## Contact

Created by Herzani - [@Herzani](https://github.com/Herzani)

---

**Happy Swiping! 🎉**
