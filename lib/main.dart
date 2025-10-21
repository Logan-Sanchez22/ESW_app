// Flutter Web App: Garden + Forum + Campus Map
// Single-file example (main.dart). Drop into a Flutter project (web) and run.

import 'dart:math';
import 'package:flame/game.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:async' as dart_async;
import 'package:flame/flame.dart'; 
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flutter/animation.dart';

import 'tabs/garden_game/garden.dart';



void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Flame.device.setLandscape();
  await Flame.device.fullScreen();
  runApp(GameWidget(game: GardenGame()));
  //runApp(MyApp());
}

/*
class MyApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Garden · Forum · Campus Map',
      theme: ThemeData(
        primarySwatch: Colors.green,
      ),
      home: HomePage(),
      debugShowCheckedModeBanner: false,
    );
  }
}

class HomePage extends StatefulWidget {
  @override
  _HomePageState createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final pages = [
      GardenTab(),
      ForumTab(),
      MapTab(),
    ];

    return Scaffold(
      appBar: AppBar(
        title: Text('Garden · Forum · Campus Map'),
      ),
      body: pages[_currentIndex],
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (i) => setState(() => _currentIndex = i),
        items: [
          BottomNavigationBarItem(icon: Icon(Icons.spa), label: 'Garden'),
          BottomNavigationBarItem(icon: Icon(Icons.forum), label: 'Forum'),
          BottomNavigationBarItem(icon: Icon(Icons.map), label: 'Campus'),
        ],
      ),
    );
  }
}


// -------------------- GARDEN TAB --------------------
class GardenTab extends StatefulWidget {
  const GardenTab({super.key});

  @override
  _GardenTabState createState() => _GardenTabState();
}

class _GardenTabState extends State<GardenTab> with SingleTickerProviderStateMixin {
  static const int gridSize = 30; // full map size
  static const int viewportWidthTiles = 15;
  static const int viewportHeightTiles = 8;

  int playerX = 15, playerY = 15;
  Offset playerOffset = Offset(15, 15);
  late List<List<String>> map;

  // Smooth movement
  late AnimationController _controller;
  late Animation<Offset> _animation;
  bool isMoving = false;
  int walkFrame = 0;

  // Player sprite animations
  final Map<String, List<String>> playerSprites = {
    'up': ['assets/Player_down_0.png', 'assets/Player_up_4.png', 'assets/Player_down_3.png', 'assets/Player_down_4.png'],
    'down': ['assets/Player_down_0.png', 'assets/Player_down_1.png', 'assets/Player_down_3.png', 'assets/Player_down_4.png'],
    'left': ['assets/Player_left_0.png', 'assets/Player_left_1.png', 'assets/Player_down_3.png', 'assets/Player_down_4.png'],
    'right': ['assets/Player_right_0.png', 'assets/Player_right_1.png', 'assets/Player_down_3.png', 'assets/Player_down_4.png'],
    'upLeft': ['assets/Player_upLeft_0.png', 'assets/Player_upLeft_1.png', 'assets/Player_down_3.png', 'assets/Player_down_4.png'],
    'upRight': ['assets/Player_upRight_0.png', 'assets/Player_upRight_1.png', 'assets/Player_down_3.png', 'assets/Player_down_4.png'],
    'downLeft': ['assets/Player_downLeft_0.png', 'assets/Player_downLeft_1.png', 'assets/Player_down_3.png', 'assets/Player_down_4.png'],
    'downRight': ['assets/Player_downRight_0.png', 'assets/Player_downRight_1.png', 'assets/Player_down_3.png', 'assets/Player_down_4.png'],
  };
  String direction = 'down';

  final FocusNode _focusNode = FocusNode();
  final Set<LogicalKeyboardKey> keysHeld = {};

  @override
  void initState() {
    super.initState();
    _generateMap();

    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 400), // faster movement
    )..addListener(() {
        setState(() {
          playerOffset = _animation.value;
          walkFrame = ((_controller.value * playerSprites[direction]!.length).floor()) %
              playerSprites[direction]!.length;
        });
      });

    // Timer for continuous movement
    dart_async.Timer.periodic(const Duration(milliseconds: 100), (_) {
      int dx = 0, dy = 0;
      if (keysHeld.contains(LogicalKeyboardKey.arrowLeft) ||
          keysHeld.contains(LogicalKeyboardKey.keyA)) dx -= 1;
      if (keysHeld.contains(LogicalKeyboardKey.arrowRight) ||
          keysHeld.contains(LogicalKeyboardKey.keyD)) dx += 1;
      if (keysHeld.contains(LogicalKeyboardKey.arrowUp) ||
          keysHeld.contains(LogicalKeyboardKey.keyW)) dy -= 1;
      if (keysHeld.contains(LogicalKeyboardKey.arrowDown) ||
          keysHeld.contains(LogicalKeyboardKey.keyS)) dy += 1;

      if ((dx != 0 || dy != 0) && !isMoving) move(dx, dy);
    });
  }

  void _generateMap() {
    final rng = Random();
    map = List.generate(gridSize, (y) {
      return List.generate(gridSize, (x) {
        if (rng.nextDouble() < 0.05) {
          int choice = rng.nextInt(3);
          if (choice == 0) return 'assets/Red_Flower.png';
          if (choice == 1) return 'assets/Blue_Flower.png';
          return 'assets/Purple_Flower.png';
        }
        return 'assets/Grass.png';
      });
    });
  }

  void move(int dx, int dy) {
    if (isMoving) return;

    int newX = (playerX + dx).clamp(0, gridSize - 1);
    int newY = (playerY + dy).clamp(0, gridSize - 1);

    // Determine direction for sprite
    if (dx == -1 && dy == -1) direction = 'upLeft';
    else if (dx == 1 && dy == -1) direction = 'upRight';
    else if (dx == -1 && dy == 1) direction = 'downLeft';
    else if (dx == 1 && dy == 1) direction = 'downRight';
    else if (dx == 0 && dy == -1) direction = 'up';
    else if (dx == 0 && dy == 1) direction = 'down';
    else if (dx == -1 && dy == 0) direction = 'left';
    else if (dx == 1 && dy == 0) direction = 'right';

    _animation = Tween<Offset>(
      begin: playerOffset,
      end: Offset(newX.toDouble(), newY.toDouble()),
    ).animate(CurvedAnimation(parent: _controller, curve: Curves.linear));

    playerX = newX;
    playerY = newY;
    isMoving = true;
    _controller.forward(from: 0).whenComplete(() => isMoving = false);
  }

  String getPlayerSprite() {
    return playerSprites[direction]![walkFrame % playerSprites[direction]!.length];
  }

  @override
  Widget build(BuildContext context) {
    final screenWidth = MediaQuery.of(context).size.width;
    final screenHeight = MediaQuery.of(context).size.height;

    final double tileWidth = screenWidth / viewportWidthTiles * 0.95;
    final double tileHeight = screenHeight / viewportHeightTiles * 0.95;
    final double tileSize = min(tileWidth, tileHeight);

    final double offsetX = (playerOffset.dx - viewportWidthTiles / 2) * tileSize;
    final double offsetY = (playerOffset.dy - viewportHeightTiles / 2) * tileSize;

    return Focus(
      focusNode: _focusNode,
      autofocus: true,
      onKeyEvent: (node, event) {
        if (event is KeyDownEvent) keysHeld.add(event.logicalKey);
        if (event is KeyUpEvent) keysHeld.remove(event.logicalKey);
        return KeyEventResult.handled;
      },
      child: Center(
        child: Container(
          width: tileSize * viewportWidthTiles,
          height: tileSize * viewportHeightTiles,
          color: Colors.black,
          child: Stack(
            children: [
              // Map tiles
              for (int y = 0; y < gridSize; y++)
                for (int x = 0; x < gridSize; x++)
                  Positioned(
                    left: x * tileSize - offsetX,
                    top: y * tileSize - offsetY,
                    child: Image.asset(map[y][x], width: tileSize, height: tileSize),
                  ),
              // Player sprite
              Positioned(
                left: (viewportWidthTiles / 2) * tileSize,
                top: (viewportHeightTiles / 2) * tileSize,
                child: Image.asset(getPlayerSprite(), width: tileSize, height: tileSize),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    _focusNode.dispose();
    super.dispose();
  }
}



// -------------------- FORUM TAB --------------------
class ForumTab extends StatefulWidget {
  const ForumTab({super.key});

  @override
  _ForumTabState createState() => _ForumTabState();
}

class _ForumTabState extends State<ForumTab> {
  final TextEditingController _controller = TextEditingController();
  final List<_User> users = [];
  String? selectedUser; // If non-null, only show posts from this user

  @override
  void initState() {
    super.initState();

    // Create two example users
    users.addAll([
      _User(
        username: "Logan",
        avatarPath: 'assets/user1.png',
        posts: [
          _Post(
            username: "Logan",
            text: "Loving this sunny day! ☀️",
            time: DateTime.now().subtract(Duration(minutes: 45)),
            imagePath: 'assets/placeholder_1.png',
          ),
          _Post(
            username: "Logan",
            text: "My favorite coffee spot ☕",
            time: DateTime.now().subtract(Duration(hours: 2)),
            imagePath: 'assets/placeholder_2.png',
          ),
        ],
      ),
      _User(
        username: "Taya",
        avatarPath: 'assets/user2.png',
        posts: [
          _Post(
            username: "Taya",
            text: "Check out my new project!",
            time: DateTime.now().subtract(Duration(minutes: 30)),
            imagePath: 'assets/placeholder_3.png',
          ),
        ],
      ),
    ]);
  }

  void _addPost(String text, String imagePath) {
    if (text.trim().isEmpty) return;
    setState(() {
      final user = users.firstWhere((u) => u.username == "You", orElse: () {
        final newUser = _User(username: "You", avatarPath: 'assets/placeholder_user.png', posts: []);
        users.add(newUser);
        return newUser;
      });
      user.posts.insert(
        0,
        _Post(
          username: "You",
          text: text,
          time: DateTime.now(),
          imagePath: imagePath,
        ),
      );
    });
    _controller.clear();
  }

  String formatTime(DateTime time) {
    final now = DateTime.now();
    final difference = now.difference(time);
    if (difference.inMinutes < 60) return "${difference.inMinutes} min ago";
    if (difference.inHours < 24) return "${difference.inHours} hr ago";
    return "${difference.inDays} d ago";
  }

  void _addComment(_Post post, String text) {
    if (text.trim().isEmpty) return;
    setState(() {
      post.comments.add(_Comment(username: "You", text: text, time: DateTime.now()));
    });
  }

  @override
  Widget build(BuildContext context) {
    // Flatten all posts for the feed
    final List<_Post> allPosts = users.expand((u) => u.posts).toList();
    final displayedPosts = selectedUser == null
        ? allPosts
        : allPosts.where((p) => p.username == selectedUser).toList();

    return Row(
      children: [
        // Left: user list / profile panel
        Container(
          width: 150,
          color: Colors.grey[200],
          child: Column(
            children: [
              const Padding(
                padding: EdgeInsets.all(8.0),
                child: Text('Users', style: TextStyle(fontWeight: FontWeight.bold)),
              ),
              Expanded(
                child: ListView.builder(
                  itemCount: users.length,
                  itemBuilder: (context, i) {
                    final user = users[i];
                    return InkWell(
                      onTap: () {
                        setState(() {
                          selectedUser = user.username;
                        });
                      },
                      child: Container(
                        padding: const EdgeInsets.all(8),
                        child: Row(
                          children: [
                            CircleAvatar(
                              radius: 20,
                              backgroundImage: AssetImage(user.avatarPath),
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                user.username,
                                style: const TextStyle(fontWeight: FontWeight.bold),
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
              TextButton(
                onPressed: () {
                  setState(() {
                    selectedUser = null;
                  });
                },
                child: const Text('View All'),
              ),
            ],
          ),
        ),
        // Right: main feed
        Expanded(
          child: Column(
            children: [
              // New post input
              Padding(
                padding: const EdgeInsets.all(8.0),
                child: Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _controller,
                        decoration: InputDecoration(
                          hintText: 'Write a caption...',
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                          ),
                          contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    ElevatedButton(
                        onPressed: () =>
                            _addPost(_controller.text, 'assets/placeholder_user.png'),
                        child: const Text('Post'))
                  ],
                ),
              ),
              // Feed
              Expanded(
                child: displayedPosts.isEmpty
                    ? const Center(child: Text('No posts yet — be the first!'))
                    : ListView.builder(
                        itemCount: displayedPosts.length,
                        itemBuilder: (context, i) {
                          final p = displayedPosts[i];
                          final commentController = TextEditingController();
                          return Card(
                            margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                            shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12)),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                // User info
                                Padding(
                                  padding: const EdgeInsets.all(8.0),
                                  child: Row(
                                    children: [
                                      CircleAvatar(
                                          backgroundImage: AssetImage(
                                              users.firstWhere(
                                                      (u) => u.username == p.username)
                                                  .avatarPath)),
                                      const SizedBox(width: 8),
                                      Text(
                                        p.username,
                                        style: const TextStyle(fontWeight: FontWeight.bold),
                                      ),
                                      const Spacer(),
                                      Text(
                                        formatTime(p.time),
                                        style: const TextStyle(color: Colors.grey, fontSize: 12),
                                      ),
                                    ],
                                  ),
                                ),
                                // Post image
                                Padding(
                                  padding: const EdgeInsets.symmetric(horizontal: 8.0),
                                  child: Image.asset(
                                    p.imagePath,
                                    width: double.infinity,
                                    height: 180, // smaller but fully visible
                                    fit: BoxFit.contain,
                                  ),
                                ),
                                // Caption
                                Padding(
                                  padding: const EdgeInsets.all(8.0),
                                  child: Text(p.text),
                                ),
                                // Likes & comments
                                Padding(
                                  padding:
                                      const EdgeInsets.symmetric(horizontal: 8.0, vertical: 4),
                                  child: Row(
                                    children: [
                                      IconButton(
                                        icon: Icon(
                                          p.isLiked ? Icons.favorite : Icons.favorite_border,
                                          color: p.isLiked ? Colors.red : Colors.grey,
                                        ),
                                        onPressed: () {
                                          setState(() {
                                            p.isLiked = !p.isLiked;
                                          });
                                        },
                                      ),
                                      Text("${p.likes + (p.isLiked ? 1 : 0)} likes"),
                                    ],
                                  ),
                                ),
                                // Comments
                                Padding(
                                  padding:
                                      const EdgeInsets.symmetric(horizontal: 8.0, vertical: 2),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      for (var c in p.comments)
                                        Padding(
                                          padding: const EdgeInsets.symmetric(vertical: 2),
                                          child: RichText(
                                            text: TextSpan(
                                              style: const TextStyle(color: Colors.black),
                                              children: [
                                                TextSpan(
                                                    text: "${c.username} ",
                                                    style: const TextStyle(
                                                        fontWeight: FontWeight.bold)),
                                                TextSpan(text: c.text),
                                              ],
                                            ),
                                          ),
                                        ),
                                    ],
                                  ),
                                ),
                                // Add comment input
                                Padding(
                                  padding: const EdgeInsets.all(8.0),
                                  child: Row(
                                    children: [
                                      Expanded(
                                        child: TextField(
                                          controller: commentController,
                                          decoration: InputDecoration(
                                            hintText: 'Add a comment...',
                                            border: OutlineInputBorder(
                                              borderRadius: BorderRadius.circular(12),
                                            ),
                                            contentPadding: const EdgeInsets.symmetric(
                                                horizontal: 12, vertical: 8),
                                          ),
                                          onSubmitted: (text) {
                                            _addComment(p, text);
                                            commentController.clear();
                                          },
                                        ),
                                      ),
                                      IconButton(
                                        icon: const Icon(Icons.send),
                                        onPressed: () {
                                          _addComment(p, commentController.text);
                                          commentController.clear();
                                        },
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

// User model
class _User {
  final String username;
  final String avatarPath;
  final List<_Post> posts;
  _User({required this.username, required this.avatarPath, required this.posts});
}

// Post model
class _Post {
  final String username;
  final String text;
  final DateTime time;
  final String imagePath;
  bool isLiked = false;
  int likes = 0;
  List<_Comment> comments = [];
  _Post(
      {required this.username,
      required this.text,
      required this.time,
      required this.imagePath});
}

// Comment model
class _Comment {
  final String username;
  final String text;
  final DateTime time;
  _Comment({required this.username, required this.text, required this.time});
}

// -------------------- MAP TAB --------------------
class MapTab extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: AspectRatio(
          aspectRatio: 16 / 10,
          child: Container(
            decoration: BoxDecoration(
              border: Border.all(color: Colors.black12),
              boxShadow: [BoxShadow(color: Colors.black12, blurRadius: 6)],
            ),
            child: ClipRect(
              child: Image.asset(
                'assets/campus_map.png',
                fit: BoxFit.cover,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/*
How to fully implement this in VS Code:

1. Create a new Flutter project:
   flutter create garden_forum_map

2. Copy this file into lib/main.dart, replacing the generated one.

3. Add your campus image (the one you uploaded) into the project under:
   garden_forum_map/assets/guelph_map.png

4. Edit pubspec.yaml and add:
   flutter:
     assets:
       - assets/guelph_map.png

   (Ensure indentation is correct: two spaces before assets.)

5. Run flutter pub get to register the asset.

6. Start the project in Chrome:
   flutter run -d chrome

The app will now show three tabs: a garden simulation, a simple forum, and the University of Guelph campus map you provided.
*/

*/