import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useGardenStore } from '@/context/garden-store';

export default function TasksScreen() {
  const { points, tasks, completed, toggleTask } = useGardenStore();

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Today's Tasks</Text>
      <Text style={styles.points}>{points} pts</Text>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.taskRow, completed[item.id] && styles.taskRowDone]}
            onPress={() => toggleTask(item.id)}>
            <View>
              <Text style={styles.taskLabel}>{item.label}</Text>
              <Text style={styles.taskMeta}>{item.frequency}</Text>
            </View>
            <Text style={styles.taskPoints}>{completed[item.id] ? '✓' : `+${item.points}`}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1f14', paddingHorizontal: 20, paddingTop: 60 },
  header: { fontSize: 26, fontWeight: '700', color: '#e8f5e9', textAlign: 'center' },
  points: { fontSize: 18, fontWeight: '600', color: '#ffd54f', textAlign: 'center', marginBottom: 12 },
  list: { paddingBottom: 24 },
  taskRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#16301f',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
  },
  taskRowDone: { backgroundColor: '#234d31', opacity: 0.7 },
  taskLabel: { color: '#e8f5e9', fontSize: 14, fontWeight: '500', maxWidth: 240 },
  taskMeta: { color: '#81c784', fontSize: 11, marginTop: 2 },
  taskPoints: { color: '#ffd54f', fontWeight: '700', fontSize: 14 },
});