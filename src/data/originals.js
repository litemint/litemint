/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { asset } from '@/ui/asset.js';

const game = (id, name, desc) => ({ id, name, desc, art: asset(`games/originals/${id}.webp`), url: `https://play.litemint.com/${id}` });

export const originals = [
    game('ojello', 'Ojello', 'Get a slice of brain workout with this out-of-the-box puzzle game!'),
    game('sailorpop', 'Sailor Pop', 'Join the brave sailor and beautiful mermaid on an epic underwater adventure!'),
    game('zombiescantjump2', 'Zombies Can\'t Jump 2', 'The fight for survival continues in this epic Zombies Defense Sequel!'),
    game('zombiescantjump', 'Zombies Can\'t Jump', 'Grab your weapons and construction kit. Challenge and fun is awaiting you!'),
    game('ropeninja', 'Rope Ninja', 'Put your skills to the test in this original game where timing and concentration is everything!'),
    game('stickygoo', 'Sticky Goo', 'Enjoy endless challenge and fun in this addictive and original jumping game!'),
    game('jellyslice', 'Jelly Slice', 'Sticky fingers and gelatin desserts! Challenge yourself with some slicing fun!'),
    game('idlebrainz', 'Idle Brainz', 'Grow your brainz in this addictive idle clicker game!'),
    game('jellydoods', 'Jelly Doods', 'Stick the colors together and challenge yourself with an original puzzle game!'),
    game('pebbleboy', 'Pebble Boy', 'Adventure awaits in this original match-3 puzzle game!'),
    game('aquathief', 'Aqua Thief', 'Dive into hours of fun and help Aqua Thief to capture the underwater treasure!')
];
