import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function PlanScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">
        Moving Forward: The Plan
      </ThemedText>

      <ThemedText style={{fontSize: 10}}>
        Reflecting on the mistakes made last year, I plan on running ahead on this project solo. 
        My hope is to create a minimum viable product by the beginning of the school year.
        By having a completed project, it will give my team a training ground with concrete examples of my work which they can improve upon, 
        rather than requiring them to design the entire system themselves.
        For junior students, starting a project from the ground up can be challenging and intimidating, 
        especially when there is uncertainty surrounding the direction, scope, and expectations. 
        I believe this uncertainty was one of the factors that caused team members to lose motivation and leave the project last year.
        {'\n'}
        {'\n'}
        My hope is that at the start of the school year, we can circulate the app within the club. 
        By asking our members to use the app, we can iteraivly design and improve upon the ineviable bugs. 
        We can also take this time to add any additional content based on user feedback and creativity. 
        If all goes well, maybe by Winter semester we can fully publish the app, and move into maintance mode. 
        At this time I would probably take a step back, and we can make the maintance of this project as a side interest 
        for any future ESW club members who have an interest in coding. Further, we can start to pass this to the database for other ESW clubs.

      </ThemedText>

      <Link href="/" dismissTo style={styles.link}>
        <ThemedText type="link">
          Return
        </ThemedText>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});
