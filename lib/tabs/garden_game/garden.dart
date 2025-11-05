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
import 'components/gardenBackground.dart';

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
  await super.onLoad();

  add(TiledGrassBackground());

  player = Player();
  add(player);

  add(garden);
  garden.initializeGame();

  add(
  SpawnComponent(
    factory: (_) => Flower.random(random: _random, canSpawnTall: true),
    period: 2,
    area: Rectangle.fromLTWH(
      0,                       // start from left edge
      0,                       // start from top edge
      size.x,                  // full screen width
      size.y,                  // full screen height
    ),
    random: _random,
  ),
);


camera.follow(player);
camera.viewfinder.anchor = Anchor.center;
}


}

