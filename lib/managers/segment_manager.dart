import 'dart:math';
import 'package:esw_test/tabs/garden_game/components/flowerBlock.dart';
import 'package:esw_test/tabs/garden_game/components/grass.dart';
import 'package:flame/events.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter/animation.dart';
import 'dart:async' as dart_async;

import 'package:flame/flame.dart'; 
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flame/events.dart';
import 'package:flame/experimental.dart';
import 'package:flame/game.dart';
import 'package:flutter/material.dart';
import 'package:flame/geometry.dart';
import 'package:flame/extensions.dart';
import 'package:flame/input.dart';
import 'package:flame/parallax.dart';

import '../tabs/garden_game/garden.dart';


class Block{

  final Vector2 gridPosition;
  final Type blockType;
  Block(this.gridPosition, this.blockType);

}

final segments = [
  segment0,
  segment1,
  segment2,
];

final segment0 = [
  Block(Vector2(0,0), FlowerBlock),
  Block(Vector2(1,0), FlowerBlock),
  Block(Vector2(2,0), FlowerBlock),
  Block(Vector2(3,0), GrassBlock),
  Block(Vector2(4,0), GrassBlock),
  Block(Vector2(5,0), GrassBlock),
  Block(Vector2(6,0), GrassBlock),
  Block(Vector2(7,0), GrassBlock),
  Block(Vector2(8,0), GrassBlock),
  Block(Vector2(9,0), FlowerBlock),
  Block(Vector2(10,0), FlowerBlock),
];
final segment1 = [
  Block(Vector2(0,1), FlowerBlock),
  Block(Vector2(1,1), FlowerBlock),
  Block(Vector2(2,1), FlowerBlock),
  Block(Vector2(3,1), GrassBlock),
  Block(Vector2(4,1), GrassBlock),
  Block(Vector2(5,1), GrassBlock),
  Block(Vector2(6,1), GrassBlock),
  Block(Vector2(7,1), GrassBlock),
  Block(Vector2(8,1), GrassBlock),
  Block(Vector2(9,1), FlowerBlock),
  Block(Vector2(10,1), FlowerBlock),
];
final segment2 = [
  Block(Vector2(0,2), FlowerBlock),
  Block(Vector2(1,2), FlowerBlock),
  Block(Vector2(2,2), FlowerBlock),
  Block(Vector2(3,2), GrassBlock),
  Block(Vector2(4,2), GrassBlock),
  Block(Vector2(5,2), GrassBlock),
  Block(Vector2(6,2), GrassBlock),
  Block(Vector2(7,2), GrassBlock),
  Block(Vector2(8,2), GrassBlock),
  Block(Vector2(9,2), FlowerBlock),
  Block(Vector2(10,2), FlowerBlock),
];