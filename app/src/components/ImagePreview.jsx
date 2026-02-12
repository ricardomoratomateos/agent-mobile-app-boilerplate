import { View, Image, TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function ImagePreview({ uri, onRemove }) {
  if (!uri) return null;

  return (
    <View style={styles.container}>
      <Image source={{ uri }} style={styles.image} resizeMode="cover" />
      <TouchableOpacity style={styles.removeButton} onPress={onRemove}>
        <Text style={styles.removeText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginHorizontal: 12,
    marginBottom: 8,
    alignSelf: 'flex-start'
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0'
  },
  removeButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  removeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold'
  }
});
