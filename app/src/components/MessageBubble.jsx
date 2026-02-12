import { View, Text, Image, StyleSheet } from 'react-native';

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.container, isUser ? styles.userContainer : styles.assistantContainer]}>
      {message.imageUri && (
        <Image source={{ uri: message.imageUri }} style={styles.image} resizeMode="cover" />
      )}
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
        <Text style={[styles.text, isUser ? styles.userText : styles.assistantText]}>
          {message.content}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    marginHorizontal: 12,
    maxWidth: '80%'
  },
  userContainer: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end'
  },
  assistantContainer: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start'
  },
  bubble: {
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14
  },
  userBubble: {
    backgroundColor: '#007AFF'
  },
  assistantBubble: {
    backgroundColor: '#F0F0F0'
  },
  text: {
    fontSize: 15,
    lineHeight: 22
  },
  userText: {
    color: '#FFFFFF'
  },
  assistantText: {
    color: '#1C1C1E'
  },
  image: {
    width: 200,
    height: 150,
    borderRadius: 12,
    marginBottom: 6
  }
});
