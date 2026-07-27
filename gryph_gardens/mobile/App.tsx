import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

// --- Mock data (swap for real API calls to the Next.js backend later) ---
type Task = {
  id: string;
  label: string;
  points: number;
  frequency: 'Daily' | 'Weekly';
};

const INITIAL_TASKS: Task[] = [
  { id: '1', label: 'Bring a refillable water bottle', points: 10, frequency: 'Daily' },
  { id: '2', label: 'Take transit or bike to campus', points: 15, frequency: 'Daily' },
  { id: '3', label: 'Skip single-use cutlery at the dining hall', points: 5, frequency: 'Daily' },
  { id: '4', label: 'Attend a sustainability workshop', points: 30, frequency: 'Weekly' },
  { id: '5', label: 'Recycle correctly for a full week', points: 25, frequency: 'Weekly' },
];

// Garden grows in stages as points accumulate. Each stage unlocks more tiles.
const GARDEN_SIZE = 16; // 4x4 grid of plots
const POINTS_PER_PLOT = 10;

export default function App() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  const totalPoints = useMemo(
    () =>
      tasks.reduce((sum, t) => (completed[t.id] ? sum + t.points : sum), 0),
    [tasks, completed]
  );

  const plotsGrown = Math.min(GARDEN_SIZE, Math.floor(totalPoints / POINTS_PER_PLOT));

  const toggleTask = (id: string) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Gryph Gardens 🌱</Text>
      <Text style={styles.subheader}>University of Guelph Sustainability</Text>

      <View style={styles.pointsRow}>
        <Text style={styles.pointsText}>{totalPoints} pts</Text>
      </View>

      {/* Pixel garden grid */}
      <View style={styles.gardenGrid}>
        {Array.from({ length: GARDEN_SIZE }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.plot,
              i < plotsGrown ? styles.plotGrown : styles.plotEmpty,
            ]}
          />
        ))}
      </View>

      <Text style={styles.sectionTitle}>Today's Tasks</Text>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.taskRow,
              completed[item.id] && styles.taskRowDone,
            ]}
            onPress={() => toggleTask(item.id)}
          >
            <View>
              <Text style={styles.taskLabel}>{item.label}</Text>
              <Text style={styles.taskMeta}>{item.frequency}</Text>
            </View>
            <Text style={styles.taskPoints}>
              {completed[item.id] ? '✓' : `+${item.points}`}
            </Text>
          </TouchableOpacity>
        )}
      />

      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1f14',
    paddingHorizontal: 20,
  },
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: '#e8f5e9',
    marginTop: 12,
    textAlign: 'center',
  },
  subheader: {
    fontSize: 13,
    color: '#a5d6a7',
    textAlign: 'center',
    marginBottom: 16,
  },
  pointsRow: {
    alignItems: 'center',
    marginBottom: 12,
  },
  pointsText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffd54f',
  },
  gardenGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    backgroundColor: '#1b3a26',
    borderRadius: 12,
    padding: 8,
    marginBottom: 20,
  },
  plot: {
    width: 44,
    height: 44,
    margin: 3,
    borderRadius: 4,
  },
  plotEmpty: {
    backgroundColor: '#3e5c47',
  },
  plotGrown: {
    backgroundColor: '#66bb6a',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e8f5e9',
    marginBottom: 8,
  },
  list: {
    paddingBottom: 24,
  },
  taskRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#16301f',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
  },
  taskRowDone: {
    backgroundColor: '#234d31',
    opacity: 0.7,
  },
  taskLabel: {
    color: '#e8f5e9',
    fontSize: 14,
    fontWeight: '500',
    maxWidth: 240,
  },
  taskMeta: {
    color: '#81c784',
    fontSize: 11,
    marginTop: 2,
  },
  taskPoints: {
    color: '#ffd54f',
    fontWeight: '700',
    fontSize: 14,
  },
});
