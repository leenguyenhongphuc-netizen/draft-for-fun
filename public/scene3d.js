// Phòng chơi 3D dễ thương — Three.js, low-poly, nhẹ cho điện thoại.
import * as THREE from 'three';

export const THEMES = {
  candy: {
    label: '🍬 Kẹo Hồng',
    wall: 0xffd9e8, wall2: 0xffe8f1, floor: 0xf3c9a8, rug: 0xfff3f8, rug2: 0xffb3cf,
    felt: 0x8fdcc2, rim: 0xffffff, wood: 0xe8a87c, sky: 0xbfe6ff, skyGlow: 0xfff4c2,
    ambient: 0xfff0f5, ambientI: 0.75, sunI: 1.0, bg: 0xffe1ee,
    particles: ['💗', '💕', '🍬', '⭐', '🎀'], balloons: [0xff8fb8, 0xffd36e, 0x8fd3ff, 0xc7a6ff],
    posters: ['🍓', '🧁', '🐰'], bulbs: [0xffb3d1, 0xfff1a6, 0xa6e3ff],
    win: 'day', logo: '💗', toy: '🐰', sleeper: '🐱', flower: '🌸', pot: 0xffffff, leaf: 0x7ccf86, lampI: 14,
  },
  garden: {
    label: '🌿 Vườn Xanh',
    wall: 0xd7f2d9, wall2: 0xeaf8e4, floor: 0xe6d3a3, rug: 0xfffbe8, rug2: 0xa9dba0,
    felt: 0x6cc59b, rim: 0xfff7e0, wood: 0xc99566, sky: 0x9fdcff, skyGlow: 0xffffff,
    ambient: 0xf3fff0, ambientI: 0.8, sunI: 1.1, bg: 0xd9f5e0,
    particles: ['🌸', '🍃', '🦋', '🌼', '🍀'], balloons: [0xa8e6a1, 0xfff07a, 0xffb5a7, 0x9ad8ff],
    posters: ['🌻', '🐝', '🍄'], bulbs: [0xfff3b0, 0xc8f7c5, 0xffd6a5],
    win: 'day', logo: '🌼', toy: '🐸', sleeper: '🐶', flower: '🌼', pot: 0xffffff, leaf: 0x7ccf86, lampI: 14,
  },
  night: {
    label: '🌙 Đêm Sao',
    wall: 0x40407a, wall2: 0x4b4a8a, floor: 0x5d4b82, rug: 0x6d63b0, rug2: 0xffd86b,
    felt: 0x5a7de8, rim: 0xffe9a8, wood: 0x8a6bb0, sky: 0x1c1f4a, skyGlow: 0xfff2b3,
    ambient: 0xb7b3ff, ambientI: 0.45, sunI: 0.35, bg: 0x2b2a55,
    particles: ['⭐', '✨', '🌙', '💫'], balloons: [0xffd86b, 0xff9ec7, 0x9fe8ff, 0xc9a7ff],
    posters: ['🪐', '🌙', '🦉'], bulbs: [0xffe27a, 0xff9ec7, 0x9fe8ff],
    win: 'night', logo: '⭐', toy: '🐧', sleeper: '🐱', flower: null, pot: 0xffd86b, leaf: 0x6fc9a3, lampI: 26, dark: true,
  },
  tet: {
    label: '🧧 Tết Sum Vầy',
    wall: 0xffd2c2, wall2: 0xffe6d6, floor: 0xd9a066, rug: 0xfff1d0, rug2: 0xe53935,
    felt: 0xd84343, rim: 0xffd54f, wood: 0xb5651d, sky: 0xbfe6ff, skyGlow: 0xfff4c2,
    ambient: 0xfff3e0, ambientI: 0.8, sunI: 1.0, bg: 0xffdcc8,
    particles: ['🧧', '🌼', '🏮', '✨', '💰'], balloons: [0xe53935, 0xffd54f, 0xff8a65, 0xffca28],
    posters: ['🧧', '🐉', '🍊'], bulbs: [0xff5252, 0xffd740, 0xffab40],
    win: 'day', logo: '🧧', toy: '🐯', sleeper: '🐱', flower: '🌼', pot: 0xe53935, leaf: 0x6aa84f, lampI: 16, extra: 'tet',
  },
  ocean: {
    label: '🐚 Biển Xanh',
    wall: 0xcdeffd, wall2: 0xe3f7ff, floor: 0xf2deb0, rug: 0xfffaf0, rug2: 0x4fc3f7,
    felt: 0x4db6ac, rim: 0xffffff, wood: 0xd7b98a, sky: 0x4fc3f7, skyGlow: 0xfff59d,
    ambient: 0xf0fbff, ambientI: 0.85, sunI: 1.05, bg: 0xcfefff,
    particles: ['🫧', '🐠', '🐚', '⭐', '🫧'], balloons: [0x4fc3f7, 0xfff176, 0xff8a80, 0x80deea],
    posters: ['🐳', '🐙', '🦀'], bulbs: [0x80deea, 0xfff59d, 0xffffff],
    win: 'sea', logo: '🐚', toy: '🐧', sleeper: '🐶', flower: null, pot: 0xffffff, leaf: 0x66bb6a, lampI: 14, extra: 'ocean',
  },
  winter: {
    label: '❄️ Mùa Đông',
    wall: 0xdde7f7, wall2: 0xeef3fb, floor: 0xc9a27e, rug: 0xffffff, rug2: 0xe57373,
    felt: 0x5c9ead, rim: 0xffffff, wood: 0xa1785c, sky: 0x9fb8d9, skyGlow: 0xffffff,
    ambient: 0xf5f9ff, ambientI: 0.8, sunI: 0.8, bg: 0xdfe8f5,
    particles: ['❄️', '⛄', '✨', '❄️', '🎁'], balloons: [0xe57373, 0xffffff, 0x81c784, 0x90caf9],
    posters: ['⛄', '🦌', '🎄'], bulbs: [0xff5252, 0x69f0ae, 0xffd740],
    win: 'snow', logo: '❄️', toy: '🐻', sleeper: '🐱', flower: null, pot: 0xe57373, leaf: 0x2e7d32, lampI: 20, extra: 'winter',
  },
  sakura: {
    label: '🌸 Anh Đào',
    wall: 0xf6e1f5, wall2: 0xfbeefa, floor: 0xe8c9a8, rug: 0xfff7fb, rug2: 0xf48fb1,
    felt: 0xb39ddb, rim: 0xffffff, wood: 0xc79a7a, sky: 0xd1c4e9, skyGlow: 0xfff9c4,
    ambient: 0xfff5fb, ambientI: 0.8, sunI: 1.0, bg: 0xf8e1f3,
    particles: ['🌸', '🌸', '💮', '🦋', '💕'], balloons: [0xf48fb1, 0xce93d8, 0xfff59d, 0xb2ebf2],
    posters: ['🍡', '🎐', '🐰'], bulbs: [0xf8bbd0, 0xe1bee7, 0xfff9c4],
    win: 'day', logo: '🌸', toy: '🐰', sleeper: '🐱', flower: '🌸', pot: 0xffffff, leaf: 0x81c784, lampI: 14, extra: 'sakura',
  },
  cafe: {
    label: '☕ Cà Phê Chill',
    wall: 0xe9d5bf, wall2: 0xf3e4d2, floor: 0x8d6748, rug: 0xf6eadb, rug2: 0x8d5a3b,
    felt: 0x6d8b74, rim: 0xf5e6d0, wood: 0x6b4430, sky: 0xffcc99, skyGlow: 0xfff3c4,
    ambient: 0xfff2e0, ambientI: 0.7, sunI: 0.85, bg: 0xe8d3bb,
    particles: ['☕', '🍪', '🥐', '✨', '🧁'], balloons: [0xc8a27a, 0xf3c6a5, 0x9ccc9c, 0xf7e08a],
    posters: ['☕', '🥐', '🐻'], bulbs: [0xffe0a3, 0xffc98a, 0xfff3c4],
    win: 'day', logo: '☕', toy: '🐻', sleeper: '🐱', flower: null, pot: 0xf5f5f5, leaf: 0x6aa86a, lampI: 22, extra: 'cafe',
  },
  rainbow: {
    label: '🌈 Cầu Vồng',
    wall: 0xe8f4ff, wall2: 0xf5f0ff, floor: 0xffe9c7, rug: 0xffffff, rug2: 0xb39ddb,
    felt: 0xffb3c7, rim: 0xffffff, wood: 0xf6c59a, sky: 0xaee3ff, skyGlow: 0xffffff,
    ambient: 0xffffff, ambientI: 0.85, sunI: 1.0, bg: 0xeaf2ff,
    particles: ['🌈', '☁️', '🦄', '⭐', '💖'], balloons: [0xff8a80, 0xffd180, 0xccff90, 0x80d8ff, 0xb388ff],
    posters: ['🦄', '🌈', '🍭'], bulbs: [0xff8a80, 0xffe57f, 0x80d8ff, 0xb9f6ca],
    win: 'day', logo: '🌈', toy: '🐰', sleeper: '🐶', flower: '🌼', pot: 0xffffff, leaf: 0x7ccf86, lampI: 14, extra: 'rainbow',
  },
  space: {
    label: '🚀 Vũ Trụ',
    wall: 0x1b1d4a, wall2: 0x23265e, floor: 0x2c2f6b, rug: 0x3b3f8f, rug2: 0x7c4dff,
    felt: 0x5e35b1, rim: 0xb2ebf2, wood: 0x455a9a, sky: 0x0b0d2b, skyGlow: 0xfff59d,
    ambient: 0xb3b8ff, ambientI: 0.45, sunI: 0.35, bg: 0x141633,
    particles: ['⭐', '🪐', '✨', '🚀', '☄️'], balloons: [0x7c4dff, 0x40c4ff, 0xff4081, 0xffd740],
    posters: ['🪐', '👽', '🛸'], bulbs: [0x40c4ff, 0xe040fb, 0xffd740],
    win: 'night', logo: '🪐', toy: '🐧', sleeper: '🐱', flower: null, pot: 0x7c4dff, leaf: 0x69f0ae, lampI: 26, dark: true,
    banner: ['🚀 Bay Vào Vũ Trụ 🚀', '#e1f5fe', '#311b92'],
    props: [['🪐', -5, 5.6, -5.5, 1.4, 'spin'], ['🌙', 5, 6, -5.5, 1.1, 'bob'], ['🛸', 0, 6.3, -3, 0.9, 'fly'], ['🚀', -5.6, 1.2, 2.5, 1.2, 'bob'], ['👨‍🚀', 5.4, 1.1, 2, 1.1, 'bob'], ['☄️', 3, 6.5, -6, 0.8, 'fly']],
  },
  icecream: {
    label: '🍦 Kem Mát Lạnh',
    wall: 0xd7f7ef, wall2: 0xfff0f6, floor: 0xffe3c2, rug: 0xffffff, rug2: 0x7fdccb,
    felt: 0xffb6d5, rim: 0xffffff, wood: 0xf2c49b, sky: 0xbdeaff, skyGlow: 0xffffff,
    ambient: 0xffffff, ambientI: 0.85, sunI: 1.0, bg: 0xdff7f1,
    particles: ['🍦', '🍨', '🍧', '🍒', '✨'], balloons: [0xffb6d5, 0x7fdccb, 0xfff59d, 0xcfa7ff],
    posters: ['🍦', '🍓', '🍫'], bulbs: [0xffb6d5, 0x7fdccb, 0xfff59d],
    win: 'day', logo: '🍦', toy: '🐰', sleeper: '🐱', flower: '🌸', pot: 0xffffff, leaf: 0x7ccf86, lampI: 14,
    banner: ['🍦 Tiệm Kem Nhà Pum 🍦', '#ffffff', '#ff7eb6'],
    props: [['🍦', -5.8, 1.4, 1.5, 1.6, 'bob'], ['🍨', 5.6, 1.1, 2, 1.2, 'bob'], ['🍧', -5.2, 1, -4, 1.1], ['🍒', 5.2, 0.6, -3.5, 0.8, 'bob'], ['🧇', 0, 6.4, -6.5, 1]],
  },
  jungle: {
    label: '🌴 Rừng Nhiệt Đới',
    wall: 0xc8ecc4, wall2: 0xe2f5d6, floor: 0xb58a5a, rug: 0xf3e2b8, rug2: 0x43a047,
    felt: 0x2e7d32, rim: 0xffe082, wood: 0x8d6e63, sky: 0x9be7ff, skyGlow: 0xfff59d,
    ambient: 0xf1fff0, ambientI: 0.8, sunI: 1.1, bg: 0xcdeccf,
    particles: ['🍃', '🦜', '🦋', '🌺', '🍌'], balloons: [0x66bb6a, 0xffca28, 0xff7043, 0x29b6f6],
    posters: ['🦁', '🐒', '🦜'], bulbs: [0xffeb3b, 0x8bc34a, 0xff9800],
    win: 'day', logo: '🌴', toy: '🐯', sleeper: '🐸', flower: '🌺', pot: 0x8d6e63, leaf: 0x2e7d32, lampI: 14,
    props: [['🌴', -5.8, 2.2, -4.5, 3, ''], ['🌴', 5.8, 2.2, -4, 2.6, ''], ['🦜', -4, 4.8, -5.5, 0.9, 'bob'], ['🐒', 5.3, 3.4, -3.2, 1, 'bob'], ['🍌', 4.8, 0.5, 2.5, 0.8], ['🦋', 0, 5.5, -4, 0.7, 'fly'], ['🌺', -5.4, 0.6, 2.4, 0.8]],
  },
  autumn: {
    label: '🍁 Thu Hà Nội',
    wall: 0xfbe3c7, wall2: 0xfdeedd, floor: 0xa9754f, rug: 0xfff4e0, rug2: 0xe67e22,
    felt: 0x8d6e3f, rim: 0xffe0b2, wood: 0x8b5a3c, sky: 0xffd8a8, skyGlow: 0xfff3c4,
    ambient: 0xfff3e0, ambientI: 0.75, sunI: 0.9, bg: 0xf4d9b8,
    particles: ['🍁', '🍂', '🍂', '🌰', '☕'], balloons: [0xe67e22, 0xd35400, 0xf1c40f, 0xc0392b],
    posters: ['🍁', '☕', '🚲'], bulbs: [0xffb74d, 0xffe082, 0xff8a65],
    win: 'day', logo: '🍁', toy: '🦊', sleeper: '🐱', flower: null, pot: 0xc0392b, leaf: 0xe67e22, lampI: 18,
    banner: ['🍁 Hà Nội Mùa Thu 🍁', '#fff3e0', '#8b5a3c'],
    props: [['🚲', -5.6, 0.9, 2, 1.4], ['🌳', 5.7, 2.4, -4.2, 3], ['☕', 5.2, 0.6, 2.4, 0.8, 'bob'], ['🍂', -5, 0.15, -2, 0.7], ['🌰', 4, 0.15, 3.5, 0.6]],
  },
  midautumn: {
    label: '🏮 Đêm Trung Thu',
    wall: 0x2a2350, wall2: 0x352c66, floor: 0x4a3b6e, rug: 0x5e4a8a, rug2: 0xffb300,
    felt: 0xc62828, rim: 0xffd54f, wood: 0x6d4c41, sky: 0x1a1640, skyGlow: 0xfff59d,
    ambient: 0xffe0b2, ambientI: 0.5, sunI: 0.35, bg: 0x201b42,
    particles: ['🏮', '🥮', '⭐', '🐇', '✨'], balloons: [0xff7043, 0xffd54f, 0xe53935, 0xff8a65],
    posters: ['🥮', '🐇', '🌕'], bulbs: [0xffd54f, 0xff7043, 0xffab40],
    win: 'night', logo: '🌕', toy: '🐰', sleeper: '🐶', flower: null, pot: 0xffb300, leaf: 0x66bb6a, lampI: 28, dark: true, extra: 'tet',
    banner: ['🌕 Rước Đèn Trung Thu 🌕', '#ffe082', '#4a148c'],
    props: [['🌕', 4.8, 6, -6.2, 1.8], ['⭐', -3.5, 6.5, -6.2, 0.9, 'bob'], ['🥮', 5.4, 0.6, 2.4, 0.9], ['🐇', -5.4, 0.8, 2.2, 1.1, 'bob'], ['🐉', 0, 6.4, -4, 1.2, 'fly']],
  },
  bakery: {
    label: '🧁 Tiệm Bánh Ngọt',
    wall: 0xfff1e0, wall2: 0xffe6ec, floor: 0xd9a77a, rug: 0xfffaf2, rug2: 0xf48fb1,
    felt: 0xbcaaa4, rim: 0xffffff, wood: 0xa1887f, sky: 0xffe0b2, skyGlow: 0xffffff,
    ambient: 0xfff8f0, ambientI: 0.8, sunI: 0.95, bg: 0xffeedd,
    particles: ['🧁', '🍰', '🍩', '🍪', '🥐'], balloons: [0xf48fb1, 0xffcc80, 0xce93d8, 0xfff59d],
    posters: ['🎂', '🍩', '🥐'], bulbs: [0xffe0b2, 0xf8bbd0, 0xfff9c4],
    win: 'day', logo: '🧁', toy: '🐻', sleeper: '🐱', flower: '🌸', pot: 0xffffff, leaf: 0x81c784, lampI: 18,
    banner: ['🧁 Pum Bakery 🧁', '#fff8e1', '#8d6e63'],
    props: [['🎂', -5.7, 1.4, 1.8, 1.5, 'bob'], ['🍩', 5.6, 1, 2.2, 1, 'spin'], ['🥐', -5.2, 0.6, -3.5, 0.9], ['🍪', 5.2, 0.6, -3, 0.8, 'spin'], ['🍰', 0, 6.3, -6.5, 1]],
  },
  disco: {
    label: '🪩 Sàn Nhảy Disco',
    wall: 0x24123d, wall2: 0x2e1650, floor: 0x1a1030, rug: 0x3a1f66, rug2: 0xff4081,
    felt: 0x00bcd4, rim: 0xffd740, wood: 0x512da8, sky: 0x120822, skyGlow: 0xff80ab,
    ambient: 0xe1bee7, ambientI: 0.45, sunI: 0.3, bg: 0x180c2c,
    particles: ['🎵', '🎶', '✨', '💜', '🪩'], balloons: [0xff4081, 0x00e5ff, 0xffd740, 0x76ff03],
    posters: ['🎤', '🎧', '🕺'], bulbs: [0xff4081, 0x00e5ff, 0xffd740, 0x76ff03],
    win: 'night', logo: '🪩', toy: '🐼', sleeper: '🐱', flower: null, pot: 0xff4081, leaf: 0x76ff03, lampI: 30, dark: true,
    banner: ['🪩 Party Nhà Pum 🪩', '#ffffff', '#c2185b'],
    props: [['🪩', 0, 6.6, -2, 1.4, 'spin'], ['🎧', -5.6, 1.1, 2, 1.1, 'bob'], ['🎤', 5.6, 1.1, 2.2, 1, 'bob'], ['🕺', -5, 1.2, -4, 1.4, 'bob'], ['💃', 5, 1.2, -4, 1.4, 'bob']],
  },
  farm: {
    label: '🐄 Nông Trại Vui',
    wall: 0xfff4d6, wall2: 0xf1f8e0, floor: 0xc9a46b, rug: 0xfffbe8, rug2: 0x8bc34a,
    felt: 0x9ccc65, rim: 0xfff59d, wood: 0xa1745a, sky: 0xa6ddff, skyGlow: 0xffffff,
    ambient: 0xffffff, ambientI: 0.85, sunI: 1.1, bg: 0xeef7d9,
    particles: ['🌻', '🐝', '🌾', '🥕', '🐣'], balloons: [0xffeb3b, 0x8bc34a, 0xff7043, 0x4fc3f7],
    posters: ['🐄', '🐔', '🚜'], bulbs: [0xfff176, 0xaed581, 0xffcc80],
    win: 'day', logo: '🌻', toy: '🐷', sleeper: '🐶', flower: '🌻', pot: 0xa1745a, leaf: 0x7cb342, lampI: 14,
    props: [['🐄', -5.5, 1.2, -3.5, 1.8, 'bob'], ['🚜', 5.4, 1, -3.8, 1.6], ['🐔', -5.2, 0.6, 2.4, 0.9, 'bob'], ['🌾', 5.5, 0.9, 2.3, 1.3], ['🐣', 4.4, 0.4, 3.4, 0.6, 'bob'], ['🥕', -4, 0.3, 3.6, 0.6]],
  },
  castle: {
    label: '🏰 Lâu Đài Cổ Tích',
    wall: 0xe9dcff, wall2: 0xf4ecff, floor: 0xb9a3d9, rug: 0xfff7ff, rug2: 0xba68c8,
    felt: 0x7e57c2, rim: 0xffd54f, wood: 0x9575cd, sky: 0xd1c4e9, skyGlow: 0xfff9c4,
    ambient: 0xfaf5ff, ambientI: 0.75, sunI: 0.9, bg: 0xeadcff,
    particles: ['👑', '✨', '🦄', '💎', '⭐'], balloons: [0xba68c8, 0xffd54f, 0xf48fb1, 0x81d4fa],
    posters: ['👑', '🦄', '🏰'], bulbs: [0xffd54f, 0xe1bee7, 0xb3e5fc],
    win: 'day', logo: '👑', toy: '🐰', sleeper: '🐱', flower: '🌷', pot: 0xffd54f, leaf: 0x81c784, lampI: 18,
    banner: ['👑 Vương Quốc Nhà Pum 👑', '#fff8e1', '#6a1b9a'],
    props: [['🏰', -5.6, 2, -4.8, 3], ['🦄', 5.5, 1.3, -3.5, 1.8, 'bob'], ['👑', 0, 6.4, -6.4, 1.1, 'spin'], ['💎', 5.3, 0.6, 2.4, 0.8, 'spin'], ['🪄', -5.3, 0.9, 2.3, 0.9, 'bob']],
  },
  milktea: {
    label: '🧋 Quán Trà Sữa',
    wall: 0xf3e5d8, wall2: 0xfaf0e6, floor: 0x9c7457, rug: 0xfff8ef, rug2: 0xbc8f6f,
    felt: 0xd7b59a, rim: 0xfff3e0, wood: 0x6d4c41, sky: 0xffe0c2, skyGlow: 0xfff8e1,
    ambient: 0xfff3e6, ambientI: 0.75, sunI: 0.9, bg: 0xf1dfcc,
    particles: ['🧋', '🫧', '🍵', '✨', '🧋'], balloons: [0xbc8f6f, 0xf8bbd0, 0xa5d6a7, 0xfff59d],
    posters: ['🧋', '🍵', '🐼'], bulbs: [0xffe0b2, 0xffccbc, 0xfff9c4],
    win: 'day', logo: '🧋', toy: '🐼', sleeper: '🐹', flower: null, pot: 0xffffff, leaf: 0x7cb342, lampI: 20,
    banner: ['🧋 Trà Sữa Trân Châu 🧋', '#fff3e0', '#6d4c41'],
    props: [['🧋', -5.7, 1.4, 1.8, 1.6, 'bob'], ['🧋', 5.6, 1.2, 2, 1.2, 'bob'], ['🍵', -5.2, 0.6, -3.5, 0.9], ['🫧', 0, 5.8, -5, 0.8, 'fly'], ['🍡', 5.2, 0.7, -3.3, 0.9]],
  },
  halloween: {
    label: '🎃 Đêm Bí Ngô',
    wall: 0x2b1d3f, wall2: 0x35234d, floor: 0x3e2a1f, rug: 0x4a2f63, rug2: 0xff8f00,
    felt: 0x6a1b9a, rim: 0xffa726, wood: 0x4e342e, sky: 0x1a1030, skyGlow: 0xffcc80,
    ambient: 0xffe0b2, ambientI: 0.5, sunI: 0.35, bg: 0x1e1430,
    particles: ['🎃', '🦇', '👻', '🍬', '⭐'], balloons: [0xff8f00, 0x8e24aa, 0x43a047, 0xfdd835],
    posters: ['👻', '🎃', '🦇'], bulbs: [0xff9800, 0xab47bc, 0x76ff03],
    win: 'night', logo: '🎃', toy: '🐱', sleeper: '🐶', flower: null, pot: 0xff8f00, leaf: 0x66bb6a, lampI: 26, dark: true,
    banner: ['🎃 Đêm Bí Ngô Nhà Pum 🎃', '#ffe0b2', '#4a148c'],
    props: [['🎃', -5.6, 0.8, 2.2, 1.4, 'bob'], ['🎃', 5.5, 0.7, 2.4, 1.1, 'bob'], ['👻', -4.8, 4.5, -5, 1.2, 'fly'], ['🦇', 4.5, 5.6, -5.2, 0.9, 'fly'], ['🕸️', 5.6, 6, -6.4, 1.3], ['🍭', -5.2, 0.6, -3.5, 0.9, 'spin']],
  },
  christmas: {
    label: '🎄 Giáng Sinh Ấm Áp',
    wall: 0xfdf3e7, wall2: 0xf3e0e0, floor: 0x9a6a4b, rug: 0xfffaf2, rug2: 0xc62828,
    felt: 0x2e7d32, rim: 0xffd54f, wood: 0x8d5a3b, sky: 0xcfe8ff, skyGlow: 0xffffff,
    ambient: 0xfff5ea, ambientI: 0.75, sunI: 0.85, bg: 0xf3e7dc,
    particles: ['❄️', '🎁', '⭐', '🔔', '🍪'], balloons: [0xc62828, 0x2e7d32, 0xffd54f, 0xffffff],
    posters: ['🎅', '🦌', '⛄'], bulbs: [0xff5252, 0x69f0ae, 0xffd740, 0x40c4ff],
    win: 'snow', logo: '🎄', toy: '🐻', sleeper: '🐱', flower: null, pot: 0xc62828, leaf: 0x2e7d32, lampI: 20,
    banner: ['🎄 Merry Christmas Nhà Pum 🎄', '#fffde7', '#b71c1c'],
    props: [['🎄', -5.6, 2, -4.6, 3, ''], ['🎁', -4.6, 0.5, -3.3, 0.9], ['🎁', 5.3, 0.5, 2.6, 0.8], ['⛄', 5.5, 1.2, -3.8, 1.6, 'bob'], ['🔔', 0, 6.3, -6.4, 1, 'spin'], ['🧦', -5.7, 3.5, 1.5, 0.9, 'bob']],
  },
  pirate: {
    label: '🏴‍☠️ Tàu Hải Tặc',
    wall: 0x8d6e63, wall2: 0x795548, floor: 0x6d4c41, rug: 0xd7ccc8, rug2: 0x1565c0,
    felt: 0x00695c, rim: 0xffca28, wood: 0x4e342e, sky: 0x81d4fa, skyGlow: 0xffffff,
    ambient: 0xfff3e0, ambientI: 0.7, sunI: 1, bg: 0xbcdff0,
    particles: ['🪙', '💰', '🦜', '⚓', '💎'], balloons: [0x1565c0, 0xffca28, 0xd32f2f, 0xffffff],
    posters: ['🗺️', '🦜', '⚓'], bulbs: [0xffe082, 0xffcc80, 0xfff9c4],
    win: 'sea', logo: '⚓', toy: '🐧', sleeper: '🐶', flower: null, pot: 0x6d4c41, leaf: 0x7cb342, lampI: 16,
    banner: ['🏴‍☠️ Kho Báu Nhà Pum 🏴‍☠️', '#fff8e1', '#3e2723'],
    props: [['🏴‍☠️', -5.5, 5.4, -5.5, 1.3, 'bob'], ['🦜', 5.4, 2.8, -4.5, 1.1, 'bob'], ['💰', -5.3, 0.6, 2.4, 1], ['⚓', 5.6, 1.2, 2, 1.3], ['🗺️', 0, 6, -6.5, 1.2], ['🛶', -5, 0.6, -3.5, 1.4]],
  },
  circus: {
    label: '🎪 Rạp Xiếc Vui Nhộn',
    wall: 0xffebee, wall2: 0xfff8e1, floor: 0xd84315, rug: 0xfffde7, rug2: 0xe53935,
    felt: 0xc62828, rim: 0xffd54f, wood: 0xbf360c, sky: 0xffe0b2, skyGlow: 0xffffff,
    ambient: 0xfffaf0, ambientI: 0.8, sunI: 0.95, bg: 0xffe9d6,
    particles: ['🎈', '🎪', '⭐', '🍿', '🤹'], balloons: [0xe53935, 0xffd54f, 0x42a5f5, 0x66bb6a],
    posters: ['🤡', '🦁', '🎠'], bulbs: [0xffeb3b, 0xff5252, 0x40c4ff],
    win: 'day', logo: '🎪', toy: '🐯', sleeper: '🐶', flower: null, pot: 0xe53935, leaf: 0x7cb342, lampI: 20,
    banner: ['🎪 Rạp Xiếc Nhà Pum 🎪', '#fffde7', '#c62828'],
    props: [['🎪', -5.6, 2, -4.8, 3], ['🤹', 5.5, 1.3, -3.6, 1.6, 'bob'], ['🎠', 5.4, 1.2, 2.2, 1.4, 'spin'], ['🍿', -5.3, 0.6, 2.4, 0.9], ['🦭', -4.6, 0.8, -3, 1.1, 'bob'], ['🎈', 0, 6.2, -6, 1, 'fly']],
  },
  cinema: {
    label: '🍿 Rạp Phim Mini',
    wall: 0x311b1b, wall2: 0x3e2020, floor: 0x261313, rug: 0x5d1f1f, rug2: 0xffd54f,
    felt: 0x8e0000, rim: 0xffd54f, wood: 0x4e2a2a, sky: 0x120808, skyGlow: 0xfff59d,
    ambient: 0xffe0b2, ambientI: 0.45, sunI: 0.3, bg: 0x1a0c0c,
    particles: ['🍿', '🎬', '⭐', '🎞️', '🥤'], balloons: [0xd32f2f, 0xffd54f, 0xffffff, 0x7e57c2],
    posters: ['🎬', '🦖', '🦸'], bulbs: [0xffecb3, 0xffd54f, 0xfff9c4],
    win: 'night', logo: '🎬', toy: '🐼', sleeper: '🐹', flower: null, pot: 0xd32f2f, leaf: 0x66bb6a, lampI: 26, dark: true,
    banner: ['🎬 Rạp Phim Nhà Pum 🎬', '#fff8e1', '#b71c1c'],
    props: [['🍿', -5.6, 1.2, 2, 1.4, 'bob'], ['🥤', 5.5, 1, 2.2, 1.1, 'bob'], ['🎬', -5.2, 0.8, -3.5, 1.1], ['🎞️', 5.3, 3.2, -4.6, 1.2, 'spin'], ['📽️', 0, 6, -6.2, 1.1]],
  },
  gaming: {
    label: '🎮 Phòng Game Neon',
    wall: 0x0e1430, wall2: 0x141b3d, floor: 0x0b0f24, rug: 0x1a2250, rug2: 0x00e5ff,
    felt: 0x311b92, rim: 0x00e5ff, wood: 0x283593, sky: 0x050816, skyGlow: 0x80d8ff,
    ambient: 0xb3e5fc, ambientI: 0.45, sunI: 0.3, bg: 0x070b1d,
    particles: ['🎮', '👾', '⭐', '💎', '🕹️'], balloons: [0x00e5ff, 0xff4081, 0x76ff03, 0xffea00],
    posters: ['👾', '🕹️', '🏆'], bulbs: [0x00e5ff, 0xff4081, 0x76ff03, 0xd500f9],
    win: 'night', logo: '👾', toy: '🐸', sleeper: '🐱', flower: null, pot: 0x00e5ff, leaf: 0x76ff03, lampI: 30, dark: true,
    banner: ['🎮 Game Center Nhà Pum 🎮', '#e0f7fa', '#311b92'],
    props: [['👾', -5.4, 4.8, -5.4, 1.2, 'bob'], ['🕹️', 5.5, 1, 2.2, 1.1], ['🎮', -5.6, 1, 2, 1.2, 'spin'], ['🏆', 5.3, 1, -3.6, 1.1, 'bob'], ['🤖', -5, 1.2, -3.5, 1.4, 'bob'], ['💾', 0, 6.2, -6.2, 0.9, 'spin']],
  },
  school: {
    label: '🏫 Lớp Học Vui',
    wall: 0xe8f5e9, wall2: 0xfffde7, floor: 0xbcaaa4, rug: 0xffffff, rug2: 0x43a047,
    felt: 0x2e7d32, rim: 0xffffff, wood: 0x8d6e63, sky: 0xb3e5fc, skyGlow: 0xffffff,
    ambient: 0xffffff, ambientI: 0.85, sunI: 1.05, bg: 0xeef6ea,
    particles: ['✏️', '📚', '⭐', '🍎', '🎒'], balloons: [0x43a047, 0xffca28, 0x42a5f5, 0xef5350],
    posters: ['🔤', '🧮', '🌍'], bulbs: [0xfff9c4, 0xc8e6c9, 0xbbdefb],
    win: 'day', logo: '🍎', toy: '🐻', sleeper: '🐶', flower: '🌻', pot: 0xffca28, leaf: 0x7cb342, lampI: 14,
    banner: ['🏫 Lớp Học Nhà Pum 🏫', '#ffffff', '#2e7d32'],
    props: [['🎒', -5.6, 0.8, 2.2, 1.2], ['📚', 5.5, 0.7, 2.4, 1.1], ['🌍', -5.2, 1, -3.6, 1.1, 'spin'], ['🍎', 5.2, 0.6, -3.4, 0.8, 'bob'], ['✏️', 0, 6, -6.3, 1, 'bob'], ['🔔', 5.6, 4.5, -4.8, 0.8, 'bob']],
  },
  hotpot: {
    label: '🍲 Quán Lẩu Nướng',
    wall: 0x8d2a1f, wall2: 0x9e3426, floor: 0x5d4037, rug: 0xffe0b2, rug2: 0xd84315,
    felt: 0x6d4c41, rim: 0xffcc80, wood: 0x4e342e, sky: 0x2c1810, skyGlow: 0xffcc80,
    ambient: 0xffe0b2, ambientI: 0.6, sunI: 0.5, bg: 0x3a1d14,
    particles: ['🍲', '🍢', '🌶️', '♨️', '🥢'], balloons: [0xd84315, 0xffca28, 0xffffff, 0x8d6e63],
    posters: ['🍜', '🍢', '🥟'], bulbs: [0xffb74d, 0xff8a65, 0xffe082],
    win: 'night', logo: '🍲', toy: '🐷', sleeper: '🐶', flower: null, pot: 0xd84315, leaf: 0x7cb342, lampI: 24, dark: true,
    banner: ['🍲 Lẩu Nướng Nhà Pum 🍲', '#fff3e0', '#bf360c'],
    props: [['🍲', -5.6, 1.1, 2, 1.4, 'bob'], ['🍢', 5.5, 1, 2.2, 1.1, 'spin'], ['🏮', -5.2, 5.2, -5, 1.2, 'bob'], ['🏮', 5.2, 5.2, -5, 1.2, 'bob'], ['🥢', -5, 0.6, -3.5, 1], ['🌶️', 5.2, 0.6, -3.4, 0.9, 'bob']],
  },
  dino: {
    label: '🦖 Công Viên Khủng Long',
    wall: 0xe0f2d8, wall2: 0xf1f8e9, floor: 0xa1887f, rug: 0xfffde7, rug2: 0x8bc34a,
    felt: 0x558b2f, rim: 0xffee58, wood: 0x795548, sky: 0xb3e5fc, skyGlow: 0xffffff,
    ambient: 0xffffff, ambientI: 0.8, sunI: 1.05, bg: 0xe6f2dc,
    particles: ['🦕', '🦖', '🌿', '🥚', '🌋'], balloons: [0x8bc34a, 0xffee58, 0xff7043, 0x4fc3f7],
    posters: ['🦕', '🌋', '🥚'], bulbs: [0xfff59d, 0xc5e1a5, 0xffcc80],
    win: 'day', logo: '🦕', toy: '🐸', sleeper: '🐶', flower: '🌺', pot: 0x8d6e63, leaf: 0x558b2f, lampI: 14,
    banner: ['🦖 Jurassic Nhà Pum 🦖', '#f1f8e9', '#33691e'],
    props: [['🦖', -5.5, 1.6, -4, 2.4, 'bob'], ['🦕', 5.5, 1.6, -4, 2.4, 'bob'], ['🌋', 0, 6, -6.5, 1.5], ['🥚', -5.2, 0.5, 2.4, 0.8, 'bob'], ['🌴', 5.7, 2.2, 2, 2.4, ''], ['🦴', 4.8, 0.2, 3.3, 0.7]],
  },
  library: {
    label: '📚 Thư Viện Yên Tĩnh',
    wall: 0xefe4d2, wall2: 0xf6eee0, floor: 0x8d6e63, rug: 0xfffaf0, rug2: 0x5c6bc0,
    felt: 0x3949ab, rim: 0xd7ccc8, wood: 0x6d4c41, sky: 0xd7e9f7, skyGlow: 0xfffde7,
    ambient: 0xfff8e1, ambientI: 0.75, sunI: 0.85, bg: 0xeee3d0,
    particles: ['📖', '✨', '🔖', '☕', '🪶'], balloons: [0x5c6bc0, 0xd7ccc8, 0xffcc80, 0xa5d6a7],
    posters: ['📜', '🦉', '🔭'], bulbs: [0xfff3e0, 0xffe0b2, 0xfff9c4],
    win: 'day', logo: '🦉', toy: '🐨', sleeper: '🐱', flower: '🌷', pot: 0xffffff, leaf: 0x7cb342, lampI: 18,
    banner: ['📚 Thư Viện Nhà Pum 📚', '#fffaf0', '#283593'],
    props: [['📚', -5.6, 1, 2, 1.4], ['📚', 5.5, 0.9, 2.3, 1.2], ['🦉', -5.2, 3.4, -4.5, 1.1, 'bob'], ['🔭', 5.3, 1.2, -3.6, 1.3], ['🕯️', 0, 6, -6.3, 0.9, 'bob'], ['☕', -4.8, 0.5, -3.4, 0.7]],
  },
};

// Hình dáng nhân vật theo avatar
const CHARS = {
  '🐱': { color: 0xffc38a, ears: 'cone', earColor: 0xffa860 },
  '🐶': { color: 0xe3b98f, ears: 'floppy', earColor: 0x9c6b47 },
  '🐰': { color: 0xffffff, ears: 'long', earColor: 0xffc7d9 },
  '🐼': { color: 0xffffff, ears: 'round', earColor: 0x333333, patches: 0x333333 },
  '🦊': { color: 0xff9a52, ears: 'cone', earColor: 0xff7a2e, belly: 0xffffff },
  '🐸': { color: 0x8fdc7a, ears: 'frog', earColor: 0x8fdc7a },
  '🐷': { color: 0xffb8cc, ears: 'cone', earColor: 0xff9bb8, snout: 0xff9bb8 },
  '🐹': { color: 0xf7d29b, ears: 'round', earColor: 0xf0b874, belly: 0xffffff },
  '🐨': { color: 0xbfc3cc, ears: 'big', earColor: 0xaab0bb, snout: 0x555555 },
  '🐯': { color: 0xffb347, ears: 'round', earColor: 0xff9a1f, belly: 0xffffff },
  '🐻': { color: 0xc79566, ears: 'round', earColor: 0xa87445, snout: 0xf2d2b0 },
  '🐧': { color: 0x4a5a8c, ears: 'none', earColor: 0x4a5a8c, belly: 0xffffff, beak: 0xffb347 },
  '💕': { color: 0xffa6c9, ears: 'hearts', earColor: 0xff6f9f, topper: '💕' },
  '🌷': { color: 0xff7eb0, ears: 'petals', earColor: 0xff5c93, leaves: 0x6cc56b },
};

const emojiTexCache = new Map();
function emojiTexture(emoji, size = 128) {
  const key = emoji + size;
  if (emojiTexCache.has(key)) return emojiTexCache.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.font = `${size * 0.8}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, size / 2, size / 2 + size * 0.05);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  emojiTexCache.set(key, t);
  return t;
}

const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...opts });

function roundedBox(w, h, d, r = 0.08, color = 0xffffff) {
  const shape = new THREE.Shape();
  const x = -w / 2, y = -d / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y); shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + d - r); shape.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  shape.lineTo(x + r, y + d); shape.quadraticCurveTo(x, y + d, x, y + d - r);
  shape.lineTo(x, y + r); shape.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelSize: r * 0.6, bevelThickness: r * 0.6, bevelSegments: 3 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -h / 2, 0);
  const m = new THREE.Mesh(g, mat(color));
  m.castShadow = m.receiveShadow = true;
  return m;
}

function makeCharacter(emoji) {
  const def = CHARS[emoji] || CHARS['🐱'];
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 24), mat(def.color, { roughness: 0.6 }));
  body.scale.set(1, 0.92, 0.95);
  body.castShadow = true;
  g.add(body);
  if (def.belly) {
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 16), mat(def.belly));
    belly.position.set(0, -0.12, 0.3); belly.scale.set(1, 0.9, 0.5);
    g.add(belly);
  }
  const black = mat(0x2b2233, { roughness: 0.3 });
  const white = mat(0xffffff, { roughness: 0.2 });
  for (const sx of [-1, 1]) {
    if (def.patches) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), mat(def.patches));
      p.position.set(sx * 0.19, 0.12, 0.46); p.scale.set(1, 1.2, 0.5);
      g.add(p);
    }
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), black);
    eye.position.set(sx * 0.19, 0.12, 0.5);
    g.add(eye);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), white);
    shine.position.set(sx * 0.19 + 0.025, 0.15, 0.565);
    g.add(shine);
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), new THREE.MeshBasicMaterial({ color: 0xff8fb0, transparent: true, opacity: 0.7 }));
    blush.position.set(sx * 0.31, -0.02, 0.45); blush.lookAt(sx * 1.2, -0.02, 2);
    g.add(blush);
    // Tai
    const em = mat(def.earColor);
    let ear;
    if (def.ears === 'cone') { ear = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 12), em); ear.position.set(sx * 0.3, 0.52, 0); ear.rotation.z = -sx * 0.35; }
    if (def.ears === 'long') { ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.45, 6, 12), em); ear.position.set(sx * 0.18, 0.75, 0); ear.rotation.z = -sx * 0.15; }
    if (def.ears === 'round') { ear = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), em); ear.position.set(sx * 0.36, 0.42, 0); }
    if (def.ears === 'big') { ear = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), em); ear.position.set(sx * 0.45, 0.36, 0); ear.scale.z = 0.5; }
    if (def.ears === 'floppy') { ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.25, 6, 12), em); ear.position.set(sx * 0.5, 0.15, 0); ear.rotation.z = sx * 0.3; }
    if (def.ears === 'hearts') { ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), em); ear.position.set(sx * 0.16, 0.58, 0); ear.scale.set(1, 0.9, 0.6); }
    if (def.ears === 'petals') { ear = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 3), em); ear.position.set(sx * 0.27, 0.5, 0); ear.rotation.z = -sx * 0.25; }
    if (def.ears === 'frog') { ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), em); ear.position.set(sx * 0.2, 0.42, 0.25); }
    if (ear) { ear.castShadow = true; g.add(ear); }
  }
  if (def.snout) {
    const sn = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), mat(def.snout));
    sn.position.set(0, -0.02, 0.52); sn.scale.set(1.2, 0.8, 0.6);
    g.add(sn);
  }
  if (def.beak) {
    const bk = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 10), mat(def.beak));
    bk.position.set(0, 0.0, 0.58); bk.rotation.x = Math.PI / 2;
    g.add(bk);
  }
  if (def.ears === 'petals') { // cánh hoa giữa + lá
    const mid = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.46, 3), mat(def.earColor));
    mid.position.set(0, 0.56, -0.08); g.add(mid);
    for (const sx of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), mat(def.leaves));
      leaf.position.set(sx * 0.58, -0.25, 0.05); leaf.scale.set(0.5, 1.2, 0.35); leaf.rotation.z = sx * 0.6;
      g.add(leaf);
    }
  }
  if (def.topper) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture(def.topper), transparent: true }));
    sp.position.set(0, 0.85, 0); sp.scale.setScalar(0.42);
    g.add(sp);
  }
  // Miệng cười
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 8, 16, Math.PI), black);
  smile.position.set(0, def.snout ? -0.13 : -0.02, 0.53); smile.rotation.z = Math.PI;
  g.add(smile);
  // Tay nhỏ
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat(def.color));
    arm.position.set(sx * 0.5, -0.2, 0.25);
    g.add(arm);
  }
  return g;
}

export function createScene(canvas) {
  // Điện thoại: giảm độ phân giải, bóng đổ và chạy 30 khung/giây cho mượt, đỡ nóng máy
  const MOBILE = matchMedia('(pointer: coarse)').matches || window.innerWidth < 700;
  const DPR = window.devicePixelRatio || 1;
  // Màn PC độ phân giải cao (2K/4K, phóng 150–200%) không cần khử răng cưa, chỉ tốn sức card đồ hoạ
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !MOBILE && DPR < 1.5, alpha: false, powerPreference: MOBILE ? 'low-power' : 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // bóng đổ cập nhật cách khung cho nhẹ
  // Giới hạn tổng số điểm ảnh phải vẽ (màn to cũng chỉ vẽ ~2 triệu điểm), rồi tự hạ thêm nếu máy chạy không kịp
  const BUDGET = MOBILE ? 1.1e6 : 2.1e6;
  let quality = 1;
  const pixelRatio = () => {
    const cap = Math.sqrt(BUDGET / Math.max(1, window.innerWidth * window.innerHeight));
    return Math.max(0.5, Math.min(DPR, 1.5, cap) * quality);
  };
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  const clock = new THREE.Clock();

  let themeKey = 'candy';
  let mode = 'lobby', snap = true;   // snap: vào phòng là camera đứng đúng chỗ ngay
  let room = null; // group chứa đồ trang trí, dựng lại khi đổi theme
  const animated = []; // {obj, fn(t)}
  const chars = [null, null, null, null];
  const charState = [{}, {}, {}, {}];
  let mouseX = 0, mouseY = 0;

  const ambient = new THREE.HemisphereLight(0xffffff, 0xffe0ee, 0.7);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.position.set(4, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(MOBILE ? 512 : 1024, MOBILE ? 512 : 1024);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  const lamp = new THREE.PointLight(0xfff1d6, 18, 12, 2);
  lamp.position.set(0, 4.2, 0);
  scene.add(lamp);

  // Vị trí ghế theo góc nhìn của mình: 0 = mình (gần camera), 1 = phải, 2 = đối diện, 3 = trái
  const SEAT_POS = [
    new THREE.Vector3(0, 0, 2.7), new THREE.Vector3(2.7, 0, 0),
    new THREE.Vector3(0, 0, -2.7), new THREE.Vector3(-2.7, 0, 0),
  ];

  function build() {
    if (room) {
      scene.remove(room);
      room.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    }
    animated.length = 0;
    const T = THEMES[themeKey];
    room = new THREE.Group();
    scene.add(room);
    scene.background = new THREE.Color(T.bg);
    scene.fog = new THREE.Fog(T.bg, 16, 30);
    ambient.color.set(T.ambient); ambient.intensity = T.ambientI;
    sun.intensity = T.sunI;
    lamp.intensity = baseLamp = T.lampI || 14;

    // Sàn + tường
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), mat(T.floor));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    room.add(floor);
    // Vân gỗ sàn
    for (let i = -7; i <= 7; i += 1.2) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.05 }));
      line.rotation.x = -Math.PI / 2; line.position.set(i, 0.002, 0);
      room.add(line);
    }
    const back = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), mat(T.wall));
    back.position.set(0, 4.5, -7); back.receiveShadow = true;
    room.add(back);
    for (const sx of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), mat(T.wall2));
      side.position.set(sx * 7, 4.5, 0); side.rotation.y = -sx * Math.PI / 2; side.receiveShadow = true;
      room.add(side);
      // Chân tường
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.35, 16), mat(0xffffff));
      base.position.set(sx * 6.95, 0.17, 0);
      room.add(base);
    }
    const baseB = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 0.1), mat(0xffffff));
    baseB.position.set(0, 0.17, -6.95);
    room.add(baseB);
    // Họa tiết chấm bi trên tường sau
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: T.dark ? 0.12 : 0.45 });
    for (let x = -7; x <= 7; x += 1) for (let y = 1; y <= 8; y += 1) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), dotMat);
      d.position.set(x + (y % 2) * 0.5, y, -6.98);
      room.add(d);
    }

    // Cửa sổ
    const win = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), new THREE.MeshBasicMaterial({ color: T.sky }));
    win.add(glass);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(T.win === 'night' ? 0.32 : 0.42, 32), new THREE.MeshBasicMaterial({ color: T.skyGlow }));
    glow.position.set(0.8, 0.5, 0.01);
    win.add(glow);
    if (T.win === 'sea') {
      // Biển: nước, sóng, cá bơi
      const sea = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.9), new THREE.MeshBasicMaterial({ color: 0x1e88e5 }));
      sea.position.set(0, -0.65, 0.012); win.add(sea);
      for (let i = 0; i < 3; i++) {
        const wave = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.05), new THREE.MeshBasicMaterial({ color: 0xe3f2fd }));
        wave.position.set(0, -0.25 - i * 0.25, 0.014); win.add(wave);
        animated.push({ obj: wave, fn: (t) => { wave.position.x = Math.sin(t * 1.2 + i) * 0.08; } });
      }
      ['🐠', '🐟', '⛵'].forEach((e, i) => {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.32), new THREE.MeshBasicMaterial({ map: emojiTexture(e), transparent: true }));
        f.position.set(0, i === 2 ? -0.08 : -0.55 - i * 0.2, 0.02); win.add(f);
        animated.push({ obj: f, fn: (t) => { f.position.x = (((t * (0.15 + i * 0.05) + i) % 3) - 1.5); } });
      });
    } else if (T.win === 'snow') {
      for (let i = 0; i < 30; i++) {
        const fl = new THREE.Mesh(new THREE.CircleGeometry(0.02 + Math.random() * 0.025, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        const x0 = (Math.random() - 0.5) * 3, sp = 0.2 + Math.random() * 0.3, ph = Math.random() * 2.2;
        win.add(fl);
        animated.push({ obj: fl, fn: (t) => { fl.position.set(x0 + Math.sin(t + i) * 0.08, 1.05 - ((t * sp + ph) % 2.15), 0.015); } });
      }
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.35), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      ground.position.set(0, -0.93, 0.012); win.add(ground);
    } else if (T.win === 'night') {
      const bite = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), new THREE.MeshBasicMaterial({ color: T.sky }));
      bite.position.set(0.95, 0.6, 0.02);
      win.add(bite);
      for (let i = 0; i < 25; i++) {
        const st = new THREE.Mesh(new THREE.CircleGeometry(0.02 + Math.random() * 0.025, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        st.position.set((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 2, 0.01);
        win.add(st);
        animated.push({ obj: st, fn: (t) => { st.material.opacity = 0.5 + 0.5 * Math.sin(t * 3 + i); st.material.transparent = true; } });
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const cloud = new THREE.Group();
        for (let j = 0; j < 3; j++) {
          const c = new THREE.Mesh(new THREE.CircleGeometry(0.18 + j * 0.03, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
          c.position.set(j * 0.22, (j === 1 ? 0.08 : 0), 0.015);
          cloud.add(c);
        }
        cloud.position.set(-1.2 + i * 0.9, -0.4 + i * 0.3, 0);
        win.add(cloud);
        const sx = cloud.position.x;
        animated.push({ obj: cloud, fn: (t) => { cloud.position.x = ((sx + t * 0.08 + 1.6) % 3.0) - 1.6; } });
      }
    }
    const frameM = mat(0xffffff);
    const fh = new THREE.BoxGeometry(3.5, 0.15, 0.15), fv = new THREE.BoxGeometry(0.15, 2.5, 0.15);
    for (const y of [-1.15, 1.15, 0]) { const b = new THREE.Mesh(fh, frameM); b.position.y = y; win.add(b); }
    for (const x of [-1.68, 1.68, 0]) { const b = new THREE.Mesh(fv, frameM); b.position.x = x; win.add(b); }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 0.45), frameM);
    sill.position.set(0, -1.25, 0.2);
    win.add(sill);
    // Rèm cửa
    for (const sx of [-1, 1]) {
      const cur = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 2.8, 12, 1, true), mat(T.rug2, { side: THREE.DoubleSide }));
      cur.position.set(sx * 2.0, -0.1, 0.25);
      win.add(cur);
    }
    win.position.set(0, 4.4, -6.97);
    room.add(win);
    // Chậu cây nhỏ trên bệ cửa
    for (const x of [-1.2, 1.2]) room.add(plant(x, 3.15, -6.7, 0.35, T));

    // Thảm tròn
    const rug = new THREE.Mesh(new THREE.CircleGeometry(4.4, 48), mat(T.rug));
    rug.rotation.x = -Math.PI / 2; rug.position.y = 0.01; rug.receiveShadow = true;
    room.add(rug);
    const rugRing = new THREE.Mesh(new THREE.RingGeometry(3.9, 4.15, 48), mat(T.rug2));
    rugRing.rotation.x = -Math.PI / 2; rugRing.position.y = 0.015;
    room.add(rugRing);

    // Bàn tròn
    const table = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.18, 48), mat(T.wood));
    top.position.y = 1.0; top.castShadow = top.receiveShadow = true;
    table.add(top);
    const felt = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 0.02, 48), mat(T.felt, { roughness: 0.95 }));
    felt.position.y = 1.1; felt.receiveShadow = true;
    table.add(felt);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.09, 12, 48), mat(T.rim));
    rim.rotation.x = Math.PI / 2; rim.position.y = 1.1; rim.castShadow = true;
    table.add(rim);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 0.95, 16), mat(T.wood));
    leg.position.y = 0.5; leg.castShadow = true;
    table.add(leg);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.1, 24), mat(T.wood));
    foot.position.y = 0.05;
    table.add(foot);
    // Trái tim / ngôi sao in giữa bàn
    const logo = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), new THREE.MeshBasicMaterial({ map: emojiTexture(T.logo, 256), transparent: true, opacity: 0.35 }));
    logo.rotation.x = -Math.PI / 2; logo.position.y = 1.115;
    table.add(logo);
    room.add(table);

    // Ghế
    SEAT_POS.forEach((p, i) => {
      const chair = new THREE.Group();
      const seat = roundedBox(1.1, 0.18, 1.0, 0.1, T.wood);
      seat.position.y = 0.6;
      chair.add(seat);
      const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 12), mat(T.balloons[i % T.balloons.length]));
      cushion.scale.set(1, 0.25, 0.9); cushion.position.y = 0.72; cushion.castShadow = true;
      chair.add(cushion);
      const backrest = roundedBox(1.1, 0.14, 0.9, 0.12, T.wood);
      backrest.rotation.x = Math.PI / 2; backrest.position.set(0, 1.15, 0.5);
      chair.add(backrest);
      for (const [lx, lz] of [[-0.4, -0.35], [0.4, -0.35], [-0.4, 0.35], [0.4, 0.35]]) {
        const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 8), mat(T.wood));
        l.position.set(lx, 0.27, lz);
        chair.add(l);
      }
      chair.position.copy(p).multiplyScalar(1.12);
      chair.lookAt(0, 0, 0);
      chair.rotateY(Math.PI);
      room.add(chair);
    });

    // Kệ sách bên tường trái
    const shelf = new THREE.Group();
    const bookColors = [0xff8fb8, 0x8fd3ff, 0xffd36e, 0xa8e6a1, 0xc7a6ff, 0xffb38a];
    for (let row = 0; row < 3; row++) {
      const board = roundedBox(2.4, 0.08, 0.5, 0.03, 0xffffff);
      board.position.y = 1.4 + row * 0.85;
      shelf.add(board);
      let x = -1.0;
      while (x < 1.0) {
        const w = 0.12 + Math.random() * 0.1, h = 0.45 + Math.random() * 0.25;
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.36), mat(bookColors[Math.floor(Math.random() * bookColors.length)]));
        b.position.set(x + w / 2, board.position.y + 0.05 + h / 2, 0);
        b.rotation.z = Math.random() < 0.15 ? 0.2 : 0;
        b.castShadow = true;
        shelf.add(b);
        x += w + 0.02;
        if (Math.random() < 0.12) x += 0.25;
      }
    }
    const shelfToy = makeCharacter(T.toy);
    shelfToy.scale.setScalar(0.35);
    shelfToy.position.set(0.85, 3.37, 0);
    shelf.add(shelfToy);
    shelf.position.set(-6.7, 0, -3.2);
    shelf.rotation.y = Math.PI / 2;
    room.add(shelf);

    // Tranh treo tường
    T.posters.forEach((e, i) => {
      const fr = roundedBox(1.0, 0.06, 1.2, 0.08, [0xffffff, T.rug2, 0xfff1a6][i]);
      fr.rotation.x = Math.PI / 2;
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: emojiTexture(e, 256), transparent: true }));
      pic.position.set(0, 0, 0.12);
      const g = new THREE.Group();
      g.add(fr, pic);
      g.position.set(6.95, 4.0 + (i % 2) * 0.9, -3 + i * 1.6);
      g.rotation.y = -Math.PI / 2;
      g.rotation.z = (i - 1) * 0.06;
      room.add(g);
    });
    // Tranh trên tường sau
    [-4.8, 4.8].forEach((x, i) => {
      const g = new THREE.Group();
      const fr = roundedBox(1.3, 0.06, 1.0, 0.08, 0xffffff);
      fr.rotation.x = Math.PI / 2;
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), new THREE.MeshBasicMaterial({ map: emojiTexture(['🃏', '🐷'][i], 256), transparent: true }));
      pic.position.z = 0.12;
      g.add(fr, pic);
      g.position.set(x, 4.6, -6.94);
      room.add(g);
    });

    // Cây cảnh lớn ở góc
    room.add(plant(5.8, 0, -5.8, 1.1, T));
    room.add(plant(-5.9, 0, 3.5, 0.9, T));
    room.add(plant(5.9, 0, 3.0, 0.8, T));

    // Đèn treo trên bàn
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 3.6, 6), mat(0x555555));
    cord.position.set(0, 7.2, 0);
    room.add(cord);
    const shade = new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(T.rug2, { side: THREE.DoubleSide }));
    shade.position.set(0, 5.35, 0);
    room.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff6d5 }));
    bulb.position.set(0, 5.3, 0);
    room.add(bulb);

    // Dây đèn nháy trên tường sau
    const bulbs = [];
    for (let i = 0; i <= 28; i++) {
      const x = -6.8 + i * (13.6 / 28);
      const y = 7.6 - Math.sin((i / 28) * Math.PI * 3) ** 2 * 0.6;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: T.bulbs[i % T.bulbs.length] }));
      b.position.set(x, y, -6.85);
      room.add(b);
      bulbs.push(b);
    }
    animated.push({ obj: null, fn: (t) => bulbs.forEach((b, i) => b.scale.setScalar(0.8 + 0.35 * Math.max(0, Math.sin(t * 2.5 + i * 0.9)))) });

    // Bóng bay
    T.balloons.forEach((c, i) => {
      const g = new THREE.Group();
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 18), mat(c, { roughness: 0.25, metalness: 0.05 }));
      ball.scale.y = 1.15; ball.castShadow = true;
      g.add(ball);
      const knot = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 8), mat(c));
      knot.position.y = -0.46; knot.rotation.x = Math.PI;
      g.add(knot);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 2.2, 4), mat(0xffffff));
      str.position.y = -1.55;
      g.add(str);
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
      hl.position.set(0.14, 0.18, 0.28);
      g.add(hl);
      const corner = i < 2 ? -1 : 1;
      const bx = corner * (5.2 + (i % 2) * 0.6), bz = -5.6 + (i % 2) * 0.8, by = 3.0 + (i % 2) * 0.5;
      g.position.set(bx, by, bz);
      room.add(g);
      animated.push({ obj: g, fn: (t) => { g.position.y = by + Math.sin(t * 0.9 + i) * 0.15; g.rotation.z = Math.sin(t * 0.7 + i) * 0.08; } });
    });

    // Gối & mèo ngủ ở góc
    const pillow = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.85, 0.25, 24), mat(T.balloons[1]));
    pillow.position.set(-5.2, 0.13, -5.2); pillow.castShadow = true;
    room.add(pillow);
    const sleeper = makeCharacter(T.sleeper);
    sleeper.scale.set(0.7, 0.55, 0.7);
    sleeper.position.set(-5.2, 0.55, -5.2);
    sleeper.rotation.y = 0.6;
    room.add(sleeper);
    animated.push({ obj: sleeper, fn: (t) => { sleeper.scale.y = 0.55 + Math.sin(t * 1.6) * 0.03; } });
    const zzz = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture('💤'), transparent: true }));
    zzz.scale.setScalar(0.5);
    room.add(zzz);
    animated.push({ obj: zzz, fn: (t) => { const k = (t * 0.4) % 1; zzz.position.set(-5.0 + k * 0.4, 1.1 + k * 0.8, -5.0); zzz.material.opacity = 1 - k; } });

    // Đồ trang trí riêng của từng phòng
    if (T.extra && !T.banner) buildExtra(T);
    else if (T.extra === 'tet') buildExtra({ ...T, extra: 'tet-lanterns' });
    buildProps(T);

    // Hạt bay lơ lửng (emoji)
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture(T.particles[i % T.particles.length]), transparent: true, opacity: 0.85, depthWrite: false }));
      const sc = 0.25 + Math.random() * 0.25;
      s.scale.setScalar(sc);
      const x0 = (Math.random() - 0.5) * 12, z0 = -6 + Math.random() * 9, sp = 0.15 + Math.random() * 0.25, ph = Math.random() * 10;
      room.add(s);
      animated.push({ obj: s, fn: (t) => {
        const y = ((t * sp + ph) % 7.5);
        s.position.set(x0 + Math.sin(t * 0.6 + ph) * 0.4, y + 0.3, z0);
        s.material.opacity = Math.min(1, y, 7.5 - y) * 0.85;
      } });
    }
  }

  function textTexture(text, color, bg, w = 1024, h = 160) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${h * 0.55}px "Baloo 2", system-ui, sans-serif`;
    ctx.fillText(text, w / 2, h / 2 + 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function sprite(emoji, x, y, z, size) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture(emoji), transparent: true }));
    sp.position.set(x, y, z); sp.scale.setScalar(size);
    room.add(sp);
    return sp;
  }

  function tree(x, z, trunkColor, blossom, emojis, scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 2.2, 8), mat(trunkColor));
    trunk.position.y = 1.1; trunk.castShadow = true; g.add(trunk);
    for (const [bx, by, br] of [[-0.5, 2.0, 0.6], [0.5, 2.2, 0.55], [0, 2.7, 0.7], [-0.2, 2.3, 0.5], [0.3, 2.9, 0.45]]) {
      if (blossom) { const b = new THREE.Mesh(new THREE.SphereGeometry(br, 14, 10), mat(blossom)); b.position.set(bx, by, 0); b.castShadow = true; g.add(b); }
    }
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.5, 16), mat(0x8d6e63));
    pot.position.y = 0.25; g.add(pot);
    g.position.set(x, 0, z); g.scale.setScalar(scale);
    room.add(g);
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 0.9;
      sprite(emojis[i % emojis.length], x + Math.cos(a) * r * scale, (1.9 + Math.random() * 1.3) * scale, z + Math.sin(a) * r * 0.6 * scale, 0.28 * scale);
    }
    return g;
  }

  // Đồ trang trí kiểu "danh sách": [emoji, x, y, z, cỡ, kiểu chuyển động]
  function buildProps(T) {
    if (T.banner) {
      const [text, fg, bg] = T.banner;
      const b = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.8), new THREE.MeshBasicMaterial({ map: textTexture(text, fg, bg) }));
      b.position.set(0, 6.45, -6.9); room.add(b);
    }
    (T.props || []).forEach(([e, x, y, z, size, anim], i) => {
      const sp = sprite(e, x, y, z, size);
      if (anim === 'bob') animated.push({ obj: sp, fn: (t) => { sp.position.y = y + Math.sin(t * 1.6 + i) * 0.12; } });
      if (anim === 'spin') animated.push({ obj: sp, fn: (t) => { sp.material.rotation = Math.sin(t * 0.8 + i) * 0.4; } });
      if (anim === 'fly') animated.push({ obj: sp, fn: (t) => { sp.position.x = x + Math.sin(t * 0.4 + i) * 3; sp.position.y = y + Math.sin(t * 1.1 + i) * 0.3; } });
    });
  }

  function buildExtra(T) {
    if (T.extra === 'tet' || T.extra === 'tet-lanterns') {
      const full = T.extra === 'tet';
      // Câu chúc trên tường
      if (full) { const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.8), new THREE.MeshBasicMaterial({ map: textTexture('🧧 Chúc Mừng Năm Mới 🧧', '#ffd54f', '#c62828') }));
      banner.position.set(0, 6.45, -6.9); room.add(banner); }
      // Đèn lồng đỏ đung đưa
      [[-3.2, -3], [3.2, -3], [-4.5, 1.5], [4.5, 1.5]].forEach(([x, z], i) => {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), new THREE.MeshStandardMaterial({ color: 0xe53935, emissive: 0x8b0000, emissiveIntensity: 0.5 }));
        body.scale.y = 0.85; g.add(body);
        for (const y of [0.36, -0.36]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 12), mat(0xffd54f)); cap.position.y = y; g.add(cap); }
        const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, 0.4, 6), mat(0xffd54f)); tassel.position.y = -0.62; g.add(tassel);
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2, 4), mat(0x5d4037)); rope.position.y = 1.4; g.add(rope);
        g.position.set(x, 5.6, z); room.add(g);
        animated.push({ obj: g, fn: (t) => { g.rotation.z = Math.sin(t * 1.2 + i) * 0.06; } });
      });
      // Cây mai vàng
      if (full) {
        tree(-5.4, -1.2, 0x5d4037, null, ['🌼', '🌼', '🌼', '🧧'], 1.1);
        sprite('🍊', 5.0, 0.4, 2.4, 0.6); sprite('🍉', 5.6, 0.35, 1.8, 0.6);
      }
    }
    if (T.extra === 'ocean') {
      // Phao tròn trên tường
      const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 12, 24), mat(0xffffff));
      buoy.position.set(-6.9, 4.2, 1.5); buoy.rotation.y = Math.PI / 2; room.add(buoy);
      for (let i = 0; i < 4; i++) {
        const seg = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.17, 12, 6, Math.PI / 4), mat(0xe53935));
        seg.position.copy(buoy.position); seg.rotation.y = Math.PI / 2; seg.rotation.x = (i * Math.PI) / 2; room.add(seg);
      }
      // Rong biển đung đưa
      [[-5.6, 4.6], [5.5, -2.5], [-4.6, -5.8]].forEach(([x, z], i) => {
        for (let k = 0; k < 3; k++) {
          const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 1.1 + k * 0.3, 4, 8), mat(0x43a047));
          w.position.set(x + k * 0.18, 0.7 + k * 0.15, z); room.add(w);
          animated.push({ obj: w, fn: (t) => { w.rotation.z = Math.sin(t * 1.4 + i + k) * 0.25; } });
        }
      });
      sprite('🐚', 3.5, 0.2, 3.8, 0.45); sprite('⭐', -3.2, 0.15, 4.0, 0.4); sprite('🦀', 4.8, 0.25, 0.5, 0.5);
      sprite('🏖️', 6.0, 0.45, -4.5, 0.8);
    }
    if (T.extra === 'winter') {
      // Người tuyết
      const sm = new THREE.Group();
      [[0.55, 0.5], [0.4, 1.3], [0.28, 1.9]].forEach(([r, y]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat(0xffffff)); b.position.y = y; b.castShadow = true; sm.add(b); });
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 8), mat(0xff8a00)); nose.rotation.x = Math.PI / 2; nose.position.set(0, 1.9, 0.38); sm.add(nose);
      for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat(0x222222)); e.position.set(sx * 0.1, 2.0, 0.25); sm.add(e); }
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 14), mat(0x333333)); hat.position.y = 2.25; sm.add(hat);
      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 8, 16), mat(0xe53935)); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.62; sm.add(scarf);
      sm.position.set(-5.2, 0, 1.4); sm.rotation.y = 0.8; room.add(sm);
      // Cây thông Noel
      const xt = new THREE.Group();
      [[1.0, 1.2, 0.9], [0.8, 1.0, 1.6], [0.55, 0.8, 2.2]].forEach(([r, h, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 12), mat(0x2e7d32)); c.position.y = y; c.castShadow = true; xt.add(c); });
      const pot2 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.5, 12), mat(0x8d6e63)); pot2.position.y = 0.25; xt.add(pot2);
      const balls = [0xff5252, 0xffd740, 0x40c4ff, 0xffffff];
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4, y = 0.8 + (i / 12) * 1.6, r = 0.95 - (i / 12) * 0.6;
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: balls[i % 4] }));
        b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); xt.add(b);
      }
      xt.position.set(5.3, 0, -3.6); room.add(xt);
      sprite('⭐', 5.3, 2.85, -3.6, 0.5);
      sprite('🎁', 4.5, 0.3, -2.6, 0.55); sprite('🎁', 6.0, 0.3, -2.8, 0.45);
    }
    if (T.extra === 'cafe') {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.8), new THREE.MeshBasicMaterial({ map: textTexture('☕ Pum Coffee ☕', '#fff3e0', '#4e342e') }));
      sign.position.set(0, 6.45, -6.9); room.add(sign);
      // Quầy bar + ly cà phê
      const bar = roundedBox(4.2, 1.1, 0.9, 0.1, 0x6b4430); bar.position.set(-6.2, 0.55, 2.2); bar.rotation.y = Math.PI / 2; room.add(bar);
      ['☕', '🧋', '🥤', '☕'].forEach((e, i) => sprite(e, -6.1, 1.35, 0.8 + i * 0.9, 0.42));
      // Đèn dây tròn ấm
      [[-3, -2.5], [3, -2.5], [0, 3]].forEach(([x, z], i) => {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffe0a3, emissive: 0xffb74d, emissiveIntensity: 0.9 }));
        bulb.position.set(x, 5.4, z); room.add(bulb);
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.4, 4), mat(0x3e2723)); cord.position.set(x, 6.7, z); room.add(cord);
        animated.push({ obj: bulb, fn: (t) => { bulb.material.emissiveIntensity = 0.7 + Math.sin(t * 2 + i) * 0.15; } });
      });
      // Khói cà phê bốc lên
      for (let i = 0; i < 3; i++) {
        const st = sprite('💨', -6.1, 1.6, 0.8 + i * 1.8, 0.3);
        animated.push({ obj: st, fn: (t) => { const k = (t * 0.5 + i * 0.33) % 1; st.position.y = 1.6 + k * 0.9; st.material.opacity = 1 - k; } });
      }
    }
    if (T.extra === 'rainbow') {
      // Cầu vồng trên tường sau
      const cols = [0xff8a80, 0xffd180, 0xffff8d, 0xccff90, 0x80d8ff, 0xb388ff];
      cols.forEach((c, i) => {
        const arc = new THREE.Mesh(new THREE.TorusGeometry(2.6 - i * 0.22, 0.11, 8, 40, Math.PI), new THREE.MeshBasicMaterial({ color: c }));
        arc.position.set(-4.6, 3.4, -6.92); arc.scale.setScalar(0.55); room.add(arc);
        const arc2 = arc.clone(); arc2.position.x = 4.6; room.add(arc2);
      });
      // Mây bông trôi
      for (let i = 0; i < 4; i++) {
        const cl = sprite('☁️', -5 + i * 3.3, 6.2 - (i % 2) * 0.5, -5.5 + (i % 2), 1.0);
        animated.push({ obj: cl, fn: (t) => { cl.position.x = -5 + i * 3.3 + Math.sin(t * 0.3 + i) * 0.6; } });
      }
      sprite('🦄', 5.2, 0.7, 2.4, 1.0);
      sprite('🍭', -5.0, 0.6, 2.8, 0.7);
    }
    if (T.extra === 'sakura') {
      tree(5.3, -4.0, 0x6d4c41, 0xf8bbd0, ['🌸', '🌸', '💮'], 1.15);
      tree(-5.6, 0.6, 0x6d4c41, 0xf3a6c8, ['🌸', '🌸'], 0.85);
      sprite('🎐', -3.5, 6.0, -6.5, 0.6); sprite('🎐', 3.5, 6.0, -6.5, 0.6);
      sprite('🍡', 4.6, 0.3, 2.6, 0.5);
    }
  }

  function plant(x, y, z, size, T) {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.26, 0.55, 16), mat(T.pot));
    pot.position.y = 0.27; pot.castShadow = true;
    g.add(pot);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 8, 20), mat(T.rug2));
    band.rotation.x = Math.PI / 2; band.position.y = 0.45;
    g.add(band);
    const leafM = mat(T.leaf);
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), leafM);
      const a = (i / 6) * Math.PI * 2;
      leaf.position.set(Math.cos(a) * 0.22, 0.85 + (i % 2) * 0.25, Math.sin(a) * 0.22);
      leaf.scale.set(0.8, 1.3, 0.8);
      leaf.castShadow = true;
      g.add(leaf);
    }
    const topLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), leafM);
    topLeaf.position.y = 1.35;
    g.add(topLeaf);
    if (T.flower) {
      const flower = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture(T.flower), transparent: true }));
      flower.position.set(0.15, 1.6, 0.2); flower.scale.setScalar(0.35);
      g.add(flower);
    }
    g.scale.setScalar(size);
    g.position.set(x, y, z);
    return g;
  }

  // ---------- Nhân vật người chơi ----------
  function setSeats(list) {
    // list[pos] = { avatar, active, passed, rank } hoặc null; pos 0 là mình (không vẽ)
    for (let pos = 1; pos < 4; pos++) {
      const info = list[pos];
      const st = charState[pos];
      if (!info) {
        if (chars[pos]) { scene.remove(chars[pos]); chars[pos] = null; st.avatar = null; }
        continue;
      }
      if (st.avatar !== info.avatar || st.acc !== info.acc) {
        if (chars[pos]) scene.remove(chars[pos]);
        const c = makeCharacter(info.avatar);
        if (info.acc) {
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture(info.acc), transparent: true }));
          sp.position.set(0.12, 0.78, 0.1); sp.scale.setScalar(0.42);
          c.add(sp);
        }
        const p = SEAT_POS[pos].clone().multiplyScalar(1.12);
        c.position.set(p.x, 1.35, p.z);
        c.lookAt(0, 1.35, 0);
        scene.add(c);
        chars[pos] = c;
        st.avatar = info.avatar;
        st.hop = 1;
      }
      Object.assign(st, info);
    }
  }

  function hop(pos, power = 1) {
    if (charState[pos]) charState[pos].hop = power;
  }
  // Bị sét đánh: xoay tít + nhảy
  function zap(pos) {
    if (charState[pos]) { charState[pos].spin = 1; charState[pos].hop = 1.2; }
  }
  // Chớp đèn cả phòng (sét)
  let flashT = 0, flashColor = new THREE.Color(0xffffff), baseLamp = 14;
  function flashLights(color = 0xfff6b0, dur = 0.7) {
    flashColor.set(color); flashT = dur; flashDur = dur;
  }
  let flashDur = 0.7;

  function seatScreen(pos) {
    const p = SEAT_POS[pos].clone().multiplyScalar(1.12);
    p.y = pos === 0 ? 1.1 : 2.15;
    if (pos === 0) p.z = 1.6;
    p.project(camera);
    return { x: (p.x * 0.5 + 0.5) * window.innerWidth, y: (-p.y * 0.5 + 0.5) * window.innerHeight };
  }

  function tableScreen() {
    const p = new THREE.Vector3(0, 1.1, 0).project(camera);
    return { x: (p.x * 0.5 + 0.5) * window.innerWidth, y: (-p.y * 0.5 + 0.5) * window.innerHeight };
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ---------- Hạt bay tung toé (chặt heo, sảnh dài, thắng…) ----------
  const bursts = [];
  function burst(emojis, count = 14, power = 1) {
    for (let i = 0; i < count; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture(emojis[i % emojis.length]), transparent: true, depthWrite: false }));
      const a = Math.random() * Math.PI * 2;
      const r = (1.2 + Math.random() * 2.2) * power;
      sp.position.set(0, 1.4, 0);
      sp.userData = { v: new THREE.Vector3(Math.cos(a) * r, (3.5 + Math.random() * 3) * power, Math.sin(a) * r), life: 1.4 + Math.random() * 0.6, spin: (Math.random() - 0.5) * 6 };
      sp.scale.setScalar(0.45 + Math.random() * 0.3);
      scene.add(sp);
      bursts.push(sp);
    }
  }
  let lastT = 0, frameNo = 0, active = true;
  // Tự điều chỉnh: đo thời gian giữa các khung, chậm thì giảm độ nét, nhanh ổn định thì tăng lại
  let perfN = 0, perfSum = 0, good = 0;
  function adapt(dt) {
    if (dt <= 0 || dt > 0.25) return;
    perfSum += dt; perfN++;
    if (perfN < 60) return;
    const ms = (perfSum / perfN) * 1000;
    perfSum = 0; perfN = 0;
    // Điện thoại cố ý vẽ 20–30 khung/giây, nên so với nhịp mong muốn chứ không so cứng 60 khung
    const expect = 16.7 * (MOBILE ? (mode === 'lobby' ? 3 : 2) : 1);
    const slow = expect * 1.45, fast = expect * 1.12;
    if (ms > slow && quality > 0.55) { quality = Math.max(0.55, quality - 0.15); good = 0; resize(); if (quality < 0.75 && renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); } }
    else if (ms < fast && quality < 1 && ++good >= 3) { quality = Math.min(1, quality + 0.1); good = 0; resize(); }
  }

  const camTarget = new THREE.Vector3();
  const camPos = new THREE.Vector3();
  let onFrame = null;

  function frame() {
    requestAnimationFrame(frame);
    frameNo++;
    if (document.body.classList.contains('moba-on')) return; // ⚔️ Đấu Trường tự vẽ, nhường hết sức máy cho nó
    if (!active) { if (onFrame && frameNo % 6 === 0) onFrame(); return; } // cảnh 2D vẫn cần cập nhật đồng hồ đếm
    // Điện thoại: 30 khung/giây khi chơi, 20 khung/giây ở sảnh cho nhẹ máy, dễ vuốt
    if (MOBILE && frameNo % (mode === 'lobby' ? 3 : 2)) return;
    if (document.hidden) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(0.1, t - lastT); lastT = t;
    adapt(dt);
    if (frameNo % 2 === 0) renderer.shadowMap.needsUpdate = true;
    for (let i = bursts.length - 1; i >= 0; i--) {
      const sp = bursts[i], u = sp.userData;
      u.v.y -= 7 * dt;
      sp.position.addScaledVector(u.v, dt);
      if (sp.position.y < 1.15 && u.v.y < 0) { sp.position.y = 1.15; u.v.y *= -0.4; u.v.x *= 0.7; u.v.z *= 0.7; }
      sp.material.rotation += u.spin * dt;
      u.life -= dt;
      sp.material.opacity = Math.min(1, u.life * 2);
      if (u.life <= 0) { scene.remove(sp); sp.material.dispose(); bursts.splice(i, 1); }
    }
    const aspect = camera.aspect;
    if (mode === 'lobby') {
      const a = t * 0.08;
      camPos.set(Math.sin(a) * 8.5, 5.2, Math.cos(a) * 8.5 + 1);
      camTarget.set(0, 1.4, 0);
      camera.fov = 50;
    } else {
      // Nhìn từ trên xuống bàn, điện thoại dọc thì lùi xa hơn
      const portrait = aspect < 1;
      const dist = portrait ? 9.6 + (1 - aspect) * 4 : 7.2;
      const height = portrait ? 9.8 + (1 - aspect) * 3 : 7.0;
      camPos.set(mouseX * 0.35, height - mouseY * 0.2, dist);
      // Điện thoại dọc: tay bài chiếm nửa dưới màn hình -> đẩy bàn lên cao hơn
      camTarget.set(0, portrait ? -0.1 - (1 - aspect) * 0.9 : 0.7, portrait ? 0.8 : 0.2);
      // Màn dọc hẹp: nới góc nhìn để 2 ghế bên trái/phải không bị cắt ngoài mép
      camera.fov = portrait ? Math.min(68, Math.max(52, 2 * Math.atan(0.31 / aspect) * 180 / Math.PI)) : 45;
    }
    camera.position.lerp(camPos, mode === 'lobby' || snap ? 1 : 0.06); snap = false;
    camera.lookAt(camTarget);
    camera.updateProjectionMatrix();

    animated.forEach((a) => a.fn(t));
    for (let pos = 1; pos < 4; pos++) {
      const c = chars[pos]; const st = charState[pos];
      if (!c) continue;
      st.hop = Math.max(0, (st.hop || 0) - 0.03);
      const active = st.active;
      const bob = active ? Math.abs(Math.sin(t * 6)) * 0.18 : Math.sin(t * 2 + pos) * 0.03;
      const hopY = Math.sin(st.hop * Math.PI) * 0.6;
      c.position.y = 1.35 + bob + hopY;
      const squash = active ? 1 + Math.sin(t * 12) * 0.04 : 1;
      c.scale.set(1 / squash, squash, 1 / squash);
      c.rotation.z = st.passed ? Math.sin(t * 1.5) * 0.05 - 0.15 : 0;
      if (st.spin > 0) {
        st.spin = Math.max(0, st.spin - dt * 0.8);
        c.rotation.y = (1 - st.spin) * Math.PI * 6;
        if (st.spin === 0) { const p = SEAT_POS[pos].clone().multiplyScalar(1.12); c.lookAt(0, c.position.y, 0); c.position.x = p.x; c.position.z = p.z; }
      }
    }
    if (flashT > 0) {
      flashT = Math.max(0, flashT - dt);
      const k = flashT / flashDur;
      const flick = k * (0.6 + 0.4 * Math.abs(Math.sin(t * 60)));
      lamp.color.set(0xfff1d6).lerp(flashColor, flick);
      lamp.intensity = baseLamp + flick * 160;
    }
    renderer.render(scene, camera);
    if (onFrame) onFrame();
  }

  resize();
  build();
  frame();

  return {
    setActive(v) { if (v && !active) snap = true; active = v; canvas.style.display = v ? '' : 'none'; },
    setTheme(k) { if (THEMES[k] && k !== themeKey) { themeKey = k; build(); } },
    setMode(m) { if (m !== mode) snap = true; mode = m; if (m === 'lobby') setSeats([null, null, null, null]); },
    setSeats, hop, zap, flashLights, seatScreen, tableScreen, burst,
    set onFrame(fn) { onFrame = fn; },
  };
}
