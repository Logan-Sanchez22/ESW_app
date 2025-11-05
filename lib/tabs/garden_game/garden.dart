import 'dart:math';
import 'package:esw_test/tabs/garden_game/components/grass.dart';
import 'package:esw_test/tabs/garden_game/gardenWorld.dart';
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

  @override
  Future<void> onLoad() async {
  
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

    garden.add(player);  // this line was changed for new camera system

    camera.follow(player); // this line was added for new camera system

    add(garden);
    garden.initializeGame();

    garden.add(  // changed from add to garden.add
      SpawnComponent(
        factory: (_) =>
          Flower.random(random: _random, canSpawnTall: true),
          period: 2,
          area: Rectangle.fromLTWH(100,100, size.x, -Flower.flowerSize),
          random: _random,
      ),
    );

    camera.viewfinder.anchor = Anchor.center;
  }


}

