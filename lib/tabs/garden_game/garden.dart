import 'dart:math';
import 'package:esw_test/tabs/garden_game/components/grass.dart';
import 'package:esw_test/tabs/garden_game/garden_world.dart';
import 'package:flame/events.dart';
import 'package:flame/parallax.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:async' as dart_async;
import 'package:flame/flame.dart'; 
import 'package:flame/game.dart'; 
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flutter/animation.dart';
import 'package:flame/input.dart';
import 'package:flame/experimental.dart';

import 'components/player.dart';
import 'components/flower.dart';
import '/managers/segment_manager.dart';

class GardenGame extends FlameGame with HasKeyboardHandlerComponents {
  GardenGame({
    Random? random,
  }) : _random = random ?? Random(), super(world: GardenWorld()); 


  late Player player;
  double objectSpeed = 0.0;

  final Random _random;

  GardenWorld get garden => world as GardenWorld;

  // Boundary constants - adjust these values to fit your game
  static const double boundaryPadding = 50.0;
  late double minX;
  late double maxX;
  late double minY;
  late double maxY;

  @override
  Future<void> onLoad() async {
  
    // Set up boundaries based on game size
    minX = boundaryPadding;
    maxX = size.x - boundaryPadding;
    minY = boundaryPadding;
    maxY = size.y - boundaryPadding;

    // Add visible boundary walls (optional)
    _addBoundaryWalls();

  /*
    final parallax = await loadParallaxComponent(
      [
        ParallaxImageData('Grass.png'),
        ParallaxImageData('Grass.png'),
        ParallaxImageData('Grass.png')
      ],
      baseVelocity: Vector2(0, -5),
      repeat: ImageRepeat.repeat,
      velocityMultiplierDelta: Vector2(0,5),
    );

    add(parallax);
  */

    player = Player();

    garden.add(player);

    camera.follow(player);

    add(garden);
    garden.initializeGame();

    garden.add(
      SpawnComponent(
        factory: (_) =>
          Flower.random(random: _random, canSpawnTall: true),
          period: 2,
          area: Rectangle.fromLTWH(minX, minY, maxX - minX, maxY - minY),
          random: _random,
      ),
    );

    camera.viewfinder.anchor = Anchor.center;
  }

  // Add visual boundary walls
  void _addBoundaryWalls() {
    final wallColor = Colors.brown.withOpacity(0.8);
    final wallThickness = 10.0;

    // Top wall
    garden.add(
      RectangleComponent(
        position: Vector2(0, 0),
        size: Vector2(size.x, wallThickness),
        paint: Paint()..color = wallColor,
      )..add(RectangleHitbox()),
    );

    // Bottom wall
    garden.add(
      RectangleComponent(
        position: Vector2(0, size.y - wallThickness),
        size: Vector2(size.x, wallThickness),
        paint: Paint()..color = wallColor,
      )..add(RectangleHitbox()),
    );

    // Left wall
    garden.add(
      RectangleComponent(
        position: Vector2(0, 0),
        size: Vector2(wallThickness, size.y),
        paint: Paint()..color = wallColor,
      )..add(RectangleHitbox()),
    );

    // Right wall
    garden.add(
      RectangleComponent(
        position: Vector2(size.x - wallThickness, 0),
        size: Vector2(wallThickness, size.y),
        paint: Paint()..color = wallColor,
      )..add(RectangleHitbox()),
    );
  }

  @override
  void update(double dt) {
    super.update(dt);
    
    // Clamp player position within boundaries
    if (player.isMounted) {
      player.position.x = player.position.x.clamp(minX, maxX);
      player.position.y = player.position.y.clamp(minY, maxY);
    }
  }
}