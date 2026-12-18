import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

type Word = {
  word: string;
  meaning: string;
  pronunciation: string;
  example: string;
};

type Expression = {
  phrase: string;
  meaning: string;
  pronunciation: string;
  example: string;
};

type EnglishLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

type ComprehensionQuestion = {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
};

type Story = {
  id: string;
  title: string;
  level: EnglishLevel;
  words: string[];
  expressions?: string[];
  paragraphs: string[];
  comprehensionQuestions?: ComprehensionQuestion[];
};

const levelNames: Record<EnglishLevel, string> = {
  A1: 'Iniciante',
  A2: 'Básico',
  B1: 'Intermediário',
  B2: 'Intermediário superior',
  C1: 'Avançado',
  C2: 'Domínio pleno',
};

const englishLevels: EnglishLevel[] = [
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
  'C2',
];

const words: Record<string, Word> = {
  clothes: {
    word: 'clothes',
    meaning: 'roupas',
    pronunciation: 'clôudz',
    example: 'I need to buy some new clothes.',
  },
  clothing: {
    word: 'clothing',
    meaning: 'vestuário / roupas',
    pronunciation: 'clôu-dhing',
    example: 'This clothing store is very popular.',
  },
  store: {
    word: 'store',
    meaning: 'loja',
    pronunciation: 'stór',
    example: 'There is a clothing store next to the supermarket.',
  },
  shirt: {
    word: 'shirt',
    meaning: 'camisa',
    pronunciation: 'shârt',
    example: 'I like this blue shirt.',
  },
  't-shirt': {
    word: 'T-shirt',
    meaning: 'camiseta',
    pronunciation: 'tii-shârt',
    example: 'I usually wear a T-shirt on hot days.',
  },
  pants: {
    word: 'pants',
    meaning: 'calça',
    pronunciation: 'pénts',
    example: 'These pants are comfortable.',
  },
  jeans: {
    word: 'jeans',
    meaning: 'calça jeans',
    pronunciation: 'djiinz',
    example: 'I wear jeans every day.',
  },
  shorts: {
    word: 'shorts',
    meaning: 'shorts / bermuda',
    pronunciation: 'shórts',
    example: 'I like wearing shorts in summer.',
  },
  dress: {
    word: 'dress',
    meaning: 'vestido / vestir-se',
    pronunciation: 'drés',
    example: 'That red dress is beautiful.',
  },
  skirt: {
    word: 'skirt',
    meaning: 'saia',
    pronunciation: 'skârt',
    example: 'She wants to buy a black skirt.',
  },
  jacket: {
    word: 'jacket',
    meaning: 'jaqueta',
    pronunciation: 'djá-ket',
    example: 'I need a jacket because it is cold outside.',
  },
  coat: {
    word: 'coat',
    meaning: 'casaco / sobretudo',
    pronunciation: 'côut',
    example: 'I wear a warm coat in winter.',
  },
  shoes: {
    word: 'shoes',
    meaning: 'sapatos / calçados',
    pronunciation: 'shuuz',
    example: 'These shoes are very comfortable.',
  },
  socks: {
    word: 'socks',
    meaning: 'meias',
    pronunciation: 'sóks',
    example: 'I need a new pair of socks.',
  },
  size: {
    word: 'size',
    meaning: 'tamanho',
    pronunciation: 'sáiz',
    example: 'What size do you wear?',
  },
  medium: {
    word: 'medium',
    meaning: 'médio / tamanho M',
    pronunciation: 'míi-di-âm',
    example: 'I usually wear a medium T-shirt.',
  },
  large: {
    word: 'large',
    meaning: 'grande / tamanho G',
    pronunciation: 'lárdj',
    example: 'Do you have this shirt in large?',
  },
  color: {
    word: 'color',
    meaning: 'cor',
    pronunciation: 'câ-ler',
    example: 'What is your favorite color?',
  },
  red: {
    word: 'red',
    meaning: 'vermelho / vermelha',
    pronunciation: 'réd',
    example: 'She likes that red dress.',
  },
  blue: {
    word: 'blue',
    meaning: 'azul',
    pronunciation: 'bluu',
    example: 'Blue is my favorite color.',
  },
  green: {
    word: 'green',
    meaning: 'verde',
    pronunciation: 'griin',
    example: 'I would like a green T-shirt.',
  },
  black: {
    word: 'black',
    meaning: 'preto / preta',
    pronunciation: 'blék',
    example: 'These black shoes are beautiful.',
  },
  white: {
    word: 'white',
    meaning: 'branco / branca',
    pronunciation: 'uáit',
    example: 'He usually wears a white shirt.',
  },
  yellow: {
    word: 'yellow',
    meaning: 'amarelo / amarela',
    pronunciation: 'ié-lôu',
    example: 'That yellow skirt is very pretty.',
  },
  fit: {
    word: 'fit',
    meaning: 'servir / vestir bem / ajustar-se',
    pronunciation: 'fit',
    example: 'These jeans fit me well.',
  },
  cash: {
    word: 'cash',
    meaning: 'dinheiro em espécie',
    pronunciation: 'késh',
    example: 'I would like to pay in cash.',
  },
  card: {
    word: 'card',
    meaning: 'cartão',
    pronunciation: 'kárd',
    example: 'Can I pay by card?',
  },
  pay: {
    word: 'pay',
    meaning: 'pagar',
    pronunciation: 'pêi',
    example: 'I need to pay for these clothes.',
  },
  cheaper: {
    word: 'cheaper',
    meaning: 'mais barato / mais barata',
    pronunciation: 'tchíi-per',
    example: 'This shirt is cheaper than that one.',
  },
  this: {
    word: 'this',
    meaning: 'este / esta / isto',
    pronunciation: 'dhis',
    example: 'This shirt is comfortable.',
  },
  that: {
    word: 'that',
    meaning: 'aquele / aquela / aquilo / esse / essa',
    pronunciation: 'dhét',
    example: 'That jacket is expensive.',
  },
  these: {
    word: 'these',
    meaning: 'estes / estas',
    pronunciation: 'dhiiz',
    example: 'These shoes are too small.',
  },
  those: {
    word: 'those',
    meaning: 'aqueles / aquelas / esses / essas',
    pronunciation: 'dhôuz',
    example: 'Those jeans are cheaper.',
  },
  hobby: {
    word: 'hobby',
    meaning: 'passatempo / atividade de lazer',
    pronunciation: 'hó-bi',
    example: 'Reading is my favorite hobby.',
  },
  hobbies: {
    word: 'hobbies',
    meaning: 'passatempos / atividades de lazer',
    pronunciation: 'hó-biz',
    example: 'My sister and I have different hobbies.',
  },
  free: {
    word: 'free',
    meaning: 'livre / gratuito',
    pronunciation: 'frii',
    example: 'I like to read in my free time.',
  },
  time: {
    word: 'time',
    meaning: 'tempo / vez',
    pronunciation: 'táim',
    example: 'I spend time with my family.',
  },
  spare: {
    word: 'spare',
    meaning: 'extra / disponível / de reserva',
    pronunciation: 'spér',
    example: 'I listen to music in my spare time.',
  },
  like: {
    word: 'like',
    meaning: 'gostar de / como / semelhante a',
    pronunciation: 'láik',
    example: 'I like playing games.',
  },
  love: {
    word: 'love',
    meaning: 'amar / adorar / amor',
    pronunciation: 'lâv',
    example: 'I love spending time with my family.',
  },
  enjoy: {
    word: 'enjoy',
    meaning: 'gostar de / aproveitar / desfrutar',
    pronunciation: 'in-djói',
    example: 'I enjoy reading books.',
  },
  favorite: {
    word: 'favorite',
    meaning: 'favorito / preferido',
    pronunciation: 'fêi-vâ-rit',
    example: 'Swimming is my favorite hobby.',
  },
  reading: {
    word: 'reading',
    meaning: 'leitura / lendo',
    pronunciation: 'ríi-ding',
    example: 'I enjoy reading before bed.',
  },
  drawing: {
    word: 'drawing',
    meaning: 'desenho / desenhar / desenhando',
    pronunciation: 'dró-ing',
    example: 'My sister enjoys drawing.',
  },
  painting: {
    word: 'painting',
    meaning: 'pintura / pintar / pintando',
    pronunciation: 'pêin-ting',
    example: 'Painting is a relaxing hobby.',
  },
  swimming: {
    word: 'swimming',
    meaning: 'natação / nadar / nadando',
    pronunciation: 'suí-ming',
    example: 'I love swimming in summer.',
  },
  running: {
    word: 'running',
    meaning: 'corrida / correr / correndo',
    pronunciation: 'râ-ning',
    example: 'I enjoy running in the park.',
  },
  dancing: {
    word: 'dancing',
    meaning: 'dança / dançar / dançando',
    pronunciation: 'dén-sing',
    example: 'My sister loves dancing.',
  },
  singing: {
    word: 'singing',
    meaning: 'canto / cantar / cantando',
    pronunciation: 'sín-ging',
    example: 'She enjoys singing in her free time.',
  },
  traveling: {
    word: 'traveling',
    meaning: 'viajar / viajando',
    pronunciation: 'tré-vâ-ling',
    example: 'I love traveling with my family.',
  },
  fishing: {
    word: 'fishing',
    meaning: 'pesca / pescar / pescando',
    pronunciation: 'fí-shing',
    example: 'My father enjoys fishing on the weekend.',
  },
  cooking: {
    word: 'cooking',
    meaning: 'culinária / cozinhar / cozinhando',
    pronunciation: 'cú-king',
    example: 'My mother loves cooking.',
  },
  playing: {
    word: 'playing',
    meaning: 'jogar / brincar / tocar / jogando',
    pronunciation: 'plêi-ing',
    example: 'I enjoy playing football.',
  },
  watching: {
    word: 'watching',
    meaning: 'assistir / assistindo / observando',
    pronunciation: 'uó-tching',
    example: 'I like watching movies at home.',
  },
  music: {
    word: 'music',
    meaning: 'música',
    pronunciation: 'miú-zik',
    example: 'I listen to music every day.',
  },
  sport: {
    word: 'sport',
    meaning: 'esporte',
    pronunciation: 'spórt',
    example: 'Football is my favorite sport.',
  },
  game: {
    word: 'game',
    meaning: 'jogo / partida',
    pronunciation: 'guêim',
    example: 'We play a game after dinner.',
  },
  guitar: {
    word: 'guitar',
    meaning: 'violão / guitarra',
    pronunciation: 'gui-tár',
    example: 'My brother likes playing the guitar.',
  },
  football: {
    word: 'football',
    meaning: 'futebol / futebol americano, dependendo do país',
    pronunciation: 'fút-ból',
    example: 'I play football with my friends.',
  },
  photography: {
    word: 'photography',
    meaning: 'fotografia',
    pronunciation: 'fâ-tó-grâ-fi',
    example: 'Photography is my favorite hobby.',
  },
  fun: {
    word: 'fun',
    meaning: 'diversão / divertido',
    pronunciation: 'fân',
    example: 'Playing games with friends is fun.',
  },
  relax: {
    word: 'relax',
    meaning: 'relaxar / descansar',
    pronunciation: 'ri-léks',
    example: 'I listen to music to relax.',
  },
  interesting: {
    word: 'interesting',
    meaning: 'interessante',
    pronunciation: 'ín-trâ-sting',
    example: 'This book is very interesting.',
  },
  boring: {
    word: 'boring',
    meaning: 'chato / entediante',
    pronunciation: 'bó-ring',
    example: 'I think this movie is boring.',
  },
  rain: {
    word: 'rain',
    meaning: 'chuva / chover',
    pronunciation: 'rêin',
    example: 'I like the sound of the rain.',
  },
  raining: {
    word: 'raining',
    meaning: 'chovendo',
    pronunciation: 'rêi-ning',
    example: 'It is raining outside.',
  },
  rainy: {
    word: 'rainy',
    meaning: 'chuvoso / chuvosa',
    pronunciation: 'rêi-ni',
    example: 'Today is a rainy day.',
  },
  sunny: {
    word: 'sunny',
    meaning: 'ensolarado / ensolarada',
    pronunciation: 'sâ-ni',
    example: 'It is sunny today.',
  },
  cloudy: {
    word: 'cloudy',
    meaning: 'nublado / nublada',
    pronunciation: 'cláu-di',
    example: 'The sky is cloudy this morning.',
  },
  windy: {
    word: 'windy',
    meaning: 'com muito vento / ventoso',
    pronunciation: 'uín-di',
    example: 'It is cold and windy outside.',
  },
  storm: {
    word: 'storm',
    meaning: 'tempestade',
    pronunciation: 'stórm',
    example: 'There is a storm outside.',
  },
  cloud: {
    word: 'cloud',
    meaning: 'nuvem',
    pronunciation: 'cláud',
    example: 'There is a dark cloud in the sky.',
  },
  sky: {
    word: 'sky',
    meaning: 'céu',
    pronunciation: 'skái',
    example: 'The sky is beautiful today.',
  },
  umbrella: {
    word: 'umbrella',
    meaning: 'guarda-chuva',
    pronunciation: 'âm-bré-la',
    example: 'I need an umbrella when it rains.',
  },
  wet: {
    word: 'wet',
    meaning: 'molhado / molhada',
    pronunciation: 'uét',
    example: 'The garden is wet after the rain.',
  },
  dry: {
    word: 'dry',
    meaning: 'seco / seca',
    pronunciation: 'drái',
    example: 'My clothes are dry now.',
  },
  hot: {
    word: 'hot',
    meaning: 'quente',
    pronunciation: 'hót',
    example: 'It is very hot in summer.',
  },
  cold: {
    word: 'cold',
    meaning: 'frio / fria',
    pronunciation: 'côuld',
    example: 'I like to drink tea on cold days.',
  },
  warm: {
    word: 'warm',
    meaning: 'morno / agradavelmente quente',
    pronunciation: 'uórm',
    example: 'The weather is warm today.',
  },
  cool: {
    word: 'cool',
    meaning: 'fresco / levemente frio / legal',
    pronunciation: 'cuul',
    example: 'The weather is cool this morning.',
  },
  spring: {
    word: 'spring',
    meaning: 'primavera',
    pronunciation: 'spring',
    example: 'The garden is beautiful in spring.',
  },
  summer: {
    word: 'summer',
    meaning: 'verão',
    pronunciation: 'sâ-mer',
    example: 'The days are hot in summer.',
  },
  autumn: {
    word: 'autumn',
    meaning: 'outono',
    pronunciation: 'ó-tâm',
    example: 'The weather gets cooler in autumn.',
  },
  winter: {
    word: 'winter',
    meaning: 'inverno',
    pronunciation: 'uín-ter',
    example: 'I usually wear warm clothes in winter.',
  },
  season: {
    word: 'season',
    meaning: 'estação do ano / temporada',
    pronunciation: 'sí-zân',
    example: 'Summer is my favorite season.',
  },
  outside: {
    word: 'outside',
    meaning: 'fora / do lado de fora',
    pronunciation: 'áut-sáid',
    example: 'The children are playing outside.',
  },
  inside: {
    word: 'inside',
    meaning: 'dentro / do lado de dentro',
    pronunciation: 'in-sáid',
    example: 'We are staying inside today.',
  },
  stay: {
    word: 'stay',
    meaning: 'ficar / permanecer',
    pronunciation: 'stêi',
    example: 'I want to stay at home today.',
  },
  read: {
    word: 'read',
    meaning: 'ler',
    pronunciation: 'riid',
    example: 'I read books every day.',
  },
  watch: {
    word: 'watch',
    meaning: 'assistir / observar / relógio de pulso',
    pronunciation: 'uótch',
    example: 'We usually watch movies on rainy days.',
  },
  play: {
    word: 'play',
    meaning: 'jogar / brincar / tocar um instrumento',
    pronunciation: 'plêi',
    example: 'I play games with my brother.',
  },
  listen: {
    word: 'listen',
    meaning: 'escutar / ouvir atentamente',
    pronunciation: 'lí-sân',
    example: 'I listen to music after dinner.',
  },
  now: {
    word: 'now',
    meaning: 'agora',
    pronunciation: 'náu',
    example: 'I am studying English now.',
  },
  today: {
    word: 'today',
    meaning: 'hoje',
    pronunciation: 'tu-dêi',
    example: 'I am staying at home today.',
  },
  wake: {
    word: 'wake',
    meaning: 'acordar / despertar',
    pronunciation: 'uêik',
    example: 'I wake up at six every morning.',
  },
  get: {
    word: 'get',
    meaning: 'obter / conseguir / pegar',
    pronunciation: 'guét',
    example: 'I get a message from my mother every morning.',
  },
  early: {
    word: 'early',
    meaning: 'cedo / adiantado',
    pronunciation: 'âr-li',
    example: 'I usually wake up early.',
  },
  late: {
    word: 'late',
    meaning: 'tarde / atrasado',
    pronunciation: 'lêit',
    example: 'I sometimes go to bed late.',
  },
  shower: {
    word: 'shower',
    meaning: 'chuveiro / banho de chuveiro',
    pronunciation: 'sháu-er',
    example: 'I take a shower every morning.',
  },
  brush: {
    word: 'brush',
    meaning: 'escovar / escova',
    pronunciation: 'brâsh',
    example: 'I brush my teeth after breakfast.',
  },
  teeth: {
    word: 'teeth',
    meaning: 'dentes',
    pronunciation: 'tiith',
    example: 'I brush my teeth twice a day.',
  },
  wash: {
    word: 'wash',
    meaning: 'lavar',
    pronunciation: 'uósh',
    example: 'I wash my face in the morning.',
  },
  face: {
    word: 'face',
    meaning: 'rosto / face',
    pronunciation: 'fêis',
    example: 'I wash my face with cold water.',
  },
  lunch: {
    word: 'lunch',
    meaning: 'almoço',
    pronunciation: 'lântch',
    example: 'I have lunch at noon.',
  },
  dinner: {
    word: 'dinner',
    meaning: 'jantar',
    pronunciation: 'dí-ner',
    example: 'We have dinner together every evening.',
  },
  work: {
    word: 'work',
    meaning: 'trabalhar / trabalho',
    pronunciation: 'uârk',
    example: 'I work from Monday to Friday.',
  },
  study: {
    word: 'study',
    meaning: 'estudar / estudo',
    pronunciation: 'stâ-di',
    example: 'I study English every day.',
  },
  sleep: {
    word: 'sleep',
    meaning: 'dormir / sono',
    pronunciation: 'sliip',
    example: 'I sleep for eight hours every night.',
  },
  always: {
    word: 'always',
    meaning: 'sempre',
    pronunciation: 'ól-uêiz',
    example: 'I always brush my teeth before bed.',
  },
  often: {
    word: 'often',
    meaning: 'frequentemente / muitas vezes',
    pronunciation: 'ó-fen',
    example: 'I often read books after dinner.',
  },
  sometimes: {
    word: 'sometimes',
    meaning: 'às vezes',
    pronunciation: 'sâm-táimz',
    example: 'I sometimes exercise in the morning.',
  },
  never: {
    word: 'never',
    meaning: 'nunca',
    pronunciation: 'né-ver',
    example: 'I never drink coffee at night.',
  },
  before: {
    word: 'before',
    meaning: 'antes / antes de',
    pronunciation: 'bi-fór',
    example: 'I wash my hands before lunch.',
  },
  after: {
    word: 'after',
    meaning: 'depois / depois de',
    pronunciation: 'éf-ter',
    example: 'I study English after dinner.',
  },
  then: {
    word: 'then',
    meaning: 'então / em seguida',
    pronunciation: 'dhen',
    example: 'I have breakfast, and then I go to work.',
  },
  noon: {
    word: 'noon',
    meaning: 'meio-dia',
    pronunciation: 'nuun',
    example: 'I have lunch at noon.',
  },
  midnight: {
    word: 'midnight',
    meaning: 'meia-noite',
    pronunciation: 'míd-náit',
    example: 'I never go to bed after midnight.',
  },
  routine: {
    word: 'routine',
    meaning: 'rotina',
    pronunciation: 'ru-tiin',
    example: 'Exercise is part of my daily routine.',
  },
  exercise: {
    word: 'exercise',
    meaning: 'exercício / exercitar-se',
    pronunciation: 'ék-ser-sáiz',
    example: 'I exercise three times a week.',
  },
  finish: {
    word: 'finish',
    meaning: 'terminar / finalizar',
    pronunciation: 'fí-nish',
    example: 'I finish work at five.',
  },
  start: {
    word: 'start',
    meaning: 'começar / iniciar',
    pronunciation: 'stárt',
    example: 'I start work at eight.',
  },
  restaurant: {
    word: 'restaurant',
    meaning: 'restaurante',
    pronunciation: 'rés-tâ-rant',
    example: 'We usually have dinner at this restaurant.',
  },
  menu: {
    word: 'menu',
    meaning: 'cardápio / menu',
    pronunciation: 'mén-iu',
    example: 'Can I see the menu, please?',
  },
  waiter: {
    word: 'waiter',
    meaning: 'garçom',
    pronunciation: 'uêi-ter',
    example: 'The waiter brings our food.',
  },
  customer: {
    word: 'customer',
    meaning: 'cliente / consumidor',
    pronunciation: 'câs-tâ-mer',
    example: 'The customer is ready to order.',
  },
  order: {
    word: 'order',
    meaning: 'pedir / pedido / ordem',
    pronunciation: 'ór-der',
    example: 'I would like to order some food.',
  },
  meal: {
    word: 'meal',
    meaning: 'refeição',
    pronunciation: 'miil',
    example: 'Breakfast is my favorite meal.',
  },
  chicken: {
    word: 'chicken',
    meaning: 'frango / galinha',
    pronunciation: 'tchí-ken',
    example: 'I would like some chicken.',
  },
  rice: {
    word: 'rice',
    meaning: 'arroz',
    pronunciation: 'ráis',
    example: 'We have chicken and rice for lunch.',
  },
  salad: {
    word: 'salad',
    meaning: 'salada',
    pronunciation: 'sé-lâd',
    example: 'She usually eats a salad for lunch.',
  },
  soup: {
    word: 'soup',
    meaning: 'sopa',
    pronunciation: 'suup',
    example: 'The soup is hot and delicious.',
  },
  water: {
    word: 'water',
    meaning: 'água',
    pronunciation: 'uó-ter',
    example: 'Can I have some water, please?',
  },
  juice: {
    word: 'juice',
    meaning: 'suco',
    pronunciation: 'djuus',
    example: 'I drink orange juice every morning.',
  },
  tea: {
    word: 'tea',
    meaning: 'chá',
    pronunciation: 'tii',
    example: 'My mother prefers tea to coffee.',
  },
  bill: {
    word: 'bill',
    meaning: 'conta / fatura',
    pronunciation: 'bil',
    example: 'Can I have the bill, please?',
  },
  delicious: {
    word: 'delicious',
    meaning: 'delicioso / saboroso',
    pronunciation: 'di-lí-shâs',
    example: 'The food is delicious.',
  },
  hungry: {
    word: 'hungry',
    meaning: 'com fome',
    pronunciation: 'hân-gri',
    example: 'I am hungry. Let’s have dinner.',
  },
  thirsty: {
    word: 'thirsty',
    meaning: 'com sede',
    pronunciation: 'thâr-sti',
    example: 'I am thirsty and need some water.',
  },
  drink: {
    word: 'drink',
    meaning: 'beber / bebida',
    pronunciation: 'drink',
    example: 'What would you like to drink?',
  },
  food: {
    word: 'food',
    meaning: 'comida / alimento',
    pronunciation: 'fuud',
    example: 'My father likes Italian food.',
  },
  dessert: {
    word: 'dessert',
    meaning: 'sobremesa',
    pronunciation: 'di-zârt',
    example: 'Would you like some dessert?',
  },
  bedroom: {
    word: 'bedroom',
    meaning: 'quarto',
    pronunciation: 'béd-rum',
    example: 'My bedroom is small but comfortable.',
  },
  kitchen: {
    word: 'kitchen',
    meaning: 'cozinha',
    pronunciation: 'kí-tchen',
    example: 'My mother likes to cook in the kitchen.',
  },
  bathroom: {
    word: 'bathroom',
    meaning: 'banheiro',
    pronunciation: 'béth-rum',
    example: 'The bathroom is next to my bedroom.',
  },
  room: {
    word: 'room',
    meaning: 'cômodo / quarto / sala',
    pronunciation: 'rum',
    example: 'This room has two windows.',
  },
  table: {
    word: 'table',
    meaning: 'mesa',
    pronunciation: 'têi-bol',
    example: 'There is a book on the table.',
  },
  chair: {
    word: 'chair',
    meaning: 'cadeira',
    pronunciation: 'tchér',
    example: 'I sit on a chair near the window.',
  },
  bed: {
    word: 'bed',
    meaning: 'cama',
    pronunciation: 'béd',
    example: 'My bed is very comfortable.',
  },
  window: {
    word: 'window',
    meaning: 'janela',
    pronunciation: 'uín-dou',
    example: 'I open the window every morning.',
  },
  door: {
    word: 'door',
    meaning: 'porta',
    pronunciation: 'dór',
    example: 'Please close the door.',
  },
  garden: {
    word: 'garden',
    meaning: 'jardim / horta',
    pronunciation: 'gár-den',
    example: 'My father works in the garden.',
  },
  comfortable: {
    word: 'comfortable',
    meaning: 'confortável',
    pronunciation: 'câmf-ter-bol',
    example: 'This sofa is very comfortable.',
  },
  clean: {
    word: 'clean',
    meaning: 'limpo / limpar',
    pronunciation: 'klin',
    example: 'We keep our house clean.',
  },
  small: {
    word: 'small',
    meaning: 'pequeno / pequena',
    pronunciation: 'smól',
    example: 'We live in a small house.',
  },
  behind: {
    word: 'behind',
    meaning: 'atrás de',
    pronunciation: 'bi-háind',
    example: 'The garden is behind the house.',
  },
  between: {
    word: 'between',
    meaning: 'entre',
    pronunciation: 'bi-tuín',
    example: 'The table is between two chairs.',
  },
  floor: {
    word: 'floor',
    meaning: 'chão / piso / andar',
    pronunciation: 'flór',
    example: 'There is a bag on the floor.',
  },
  sofa: {
    word: 'sofa',
    meaning: 'sofá',
    pronunciation: 'sôu-fâ',
    example: 'My family likes to sit on the sofa.',
  },
  family: {
    word: 'family',
    meaning: 'família',
    pronunciation: 'fé-mâ-li',
    example: 'I love my family.',
  },
  mother: {
    word: 'mother',
    meaning: 'mãe',
    pronunciation: 'mâ-dher',
    example: 'My mother likes to cook.',
  },
  father: {
    word: 'father',
    meaning: 'pai',
    pronunciation: 'fá-dher',
    example: 'My father works every day.',
  },
  brother: {
    word: 'brother',
    meaning: 'irmão',
    pronunciation: 'brâ-dher',
    example: 'My brother likes football.',
  },
  sister: {
    word: 'sister',
    meaning: 'irmã',
    pronunciation: 'sís-ter',
    example: 'My sister loves music.',
  },
  parents: {
    word: 'parents',
    meaning: 'pais (pai e mãe)',
    pronunciation: 'pé-rents',
    example: 'I live with my parents.',
  },
  together: {
    word: 'together',
    meaning: 'juntos / juntas',
    pronunciation: 'tâ-gué-dher',
    example: 'We eat dinner together.',
  },
  younger: {
    word: 'younger',
    meaning: 'mais jovem / mais novo',
    pronunciation: 'iâng-guer',
    example: 'My sister is younger than me.',
  },
  older: {
    word: 'older',
    meaning: 'mais velho / mais velha',
    pronunciation: 'ôul-der',
    example: 'I have an older brother.',
  },
  live: {
    word: 'live',
    meaning: 'morar / viver',
    pronunciation: 'liv',
    example: 'We live in a small house.',
  },
  cook: {
    word: 'cook',
    meaning: 'cozinhar / cozinheiro',
    pronunciation: 'kuk',
    example: 'I like to cook with my mother.',
  },
  house: {
    word: 'house',
    meaning: 'casa',
    pronunciation: 'háus',
    example: 'Our house has three bedrooms.',
  },
  weekend: {
    word: 'weekend',
    meaning: 'fim de semana',
    pronunciation: 'uík-end',
    example: 'We visit our grandparents on the weekend.',
  },
  usually: {
    word: 'usually',
    meaning: 'geralmente / habitualmente',
    pronunciation: 'iú-juâ-li',
    example: 'We usually have lunch together.',
  },
  each: {
    word: 'each',
    meaning: 'cada / cada um',
    pronunciation: 'iitch',
    example: 'Each person has a different hobby.',
  },
  walk: {
    word: 'walk',
    meaning: 'caminhar / caminhada',
    pronunciation: 'wók',
    example: 'I take a walk every morning.',
  },
  weather: {
    word: 'weather',
    meaning: 'tempo / clima',
    pronunciation: 'uéder',
    example: 'The weather is beautiful today.',
  },
  beautiful: {
    word: 'beautiful',
    meaning: 'bonito / bonita',
    pronunciation: 'biútiful',
    example: 'The park is beautiful.',
  },
  quiet: {
    word: 'quiet',
    meaning: 'quieto / silencioso',
    pronunciation: 'kuáiət',
    example: 'The streets are quiet.',
  },
  noticed: {
    word: 'noticed',
    meaning: 'notei / percebeu',
    pronunciation: 'nôutist',
    example: 'I noticed a beautiful tree.',
  },
  enjoying: {
    word: 'enjoying',
    meaning: 'aproveitando / desfrutando',
    pronunciation: 'indjói-ing',
    example: 'They are enjoying the afternoon.',
  },
  morning: {
    word: 'morning',
    meaning: 'manhã',
    pronunciation: 'mór-ning',
    example: 'I wake up early every morning.',
  },
  breakfast: {
    word: 'breakfast',
    meaning: 'café da manhã',
    pronunciation: 'brék-fast',
    example: 'I make breakfast every day.',
  },
  coffee: {
    word: 'coffee',
    meaning: 'café (bebida)',
    pronunciation: 'kó-fi',
    example: 'I drink a cup of coffee.',
  },
  quickly: {
    word: 'quickly',
    meaning: 'rapidamente',
    pronunciation: 'kuík-li',
    example: 'I get dressed quickly.',
  },
  ready: {
    word: 'ready',
    meaning: 'pronto / pronta',
    pronunciation: 'ré-di',
    example: 'Everything is ready.',
  },
  supermarket: {
    word: 'supermarket',
    meaning: 'supermercado',
    pronunciation: 'sú-per-már-kit',
    example: 'I go to the supermarket.',
  },
  price: {
    word: 'price',
    meaning: 'preço',
    pronunciation: 'práis',
    example: 'What is the price?',
  },
  cheap: {
    word: 'cheap',
    meaning: 'barato / barata',
    pronunciation: 'tchíp',
    example: 'These apples are cheap.',
  },
  expensive: {
    word: 'expensive',
    meaning: 'caro / cara',
    pronunciation: 'ik-spén-siv',
    example: 'This bag is expensive.',
  },
  buy: {
    word: 'buy',
    meaning: 'comprar',
    pronunciation: 'bái',
    example: 'I want to buy some bread.',
  },
  countryside: {
    word: 'countryside',
    meaning: 'campo / zona rural',
    pronunciation: 'kân-tri-sáid',
    example: 'My grandparents live in the countryside.',
  },
  grandparents: {
    word: 'grandparents',
    meaning: 'avós',
    pronunciation: 'grând-pé-rents',
    example: 'I visited my grandparents last weekend.',
  },
  arrived: {
    word: 'arrived',
    meaning: 'chegou / chegaram',
    pronunciation: 'a-ráivd',
    example: 'We arrived at the farm in the morning.',
  },
  journey: {
    word: 'journey',
    meaning: 'viagem / percurso',
    pronunciation: 'djâr-ni',
    example: 'The journey was long but beautiful.',
  },
  decided: {
    word: 'decided',
    meaning: 'decidiu / decidiram',
    pronunciation: 'di-sái-did',
    example: 'We decided to stay another day.',
  },
  peaceful: {
    word: 'peaceful',
    meaning: 'tranquilo / pacífico',
    pronunciation: 'píss-fol',
    example: 'The countryside is peaceful and quiet.',
  },
  fresh: {
    word: 'fresh',
    meaning: 'fresco / fresca',
    pronunciation: 'frésh',
    example: 'We had fresh fruit for breakfast.',
  },
  collected: {
    word: 'collected',
    meaning: 'recolheu / colheram',
    pronunciation: 'ko-lék-tid',
    example: 'We collected vegetables from the garden.',
  },
  vegetables: {
    word: 'vegetables',
    meaning: 'vegetais / legumes',
    pronunciation: 'védj-ta-bols',
    example: 'Fresh vegetables are good for your health.',
  },
  although: {
    word: 'although',
    meaning: 'embora / apesar de que',
    pronunciation: 'ól-dhôu',
    example: 'Although it was cold, we went outside.',
  },
  spent: {
    word: 'spent',
    meaning: 'passou / passaram (tempo)',
    pronunciation: 'spént',
    example: 'We spent the weekend together.',
  },
  returned: {
    word: 'returned',
    meaning: 'retornou / voltaram',
    pronunciation: 'ri-târnd',
    example: 'We returned home on Sunday.',
  },
  downtown: {
    word: 'downtown',
    meaning: 'centro da cidade',
    pronunciation: 'dáun-táun',
    example: 'We walked around downtown.',
  },
  crowded: {
    word: 'crowded',
    meaning: 'lotado / movimentado',
    pronunciation: 'cráu-did',
    example: 'The streets were crowded.',
  },
  station: {
    word: 'station',
    meaning: 'estação',
    pronunciation: 'stêi-shan',
    example: 'We arrived at the station.',
  },
  subway: {
    word: 'subway',
    meaning: 'metrô',
    pronunciation: 'sâb-uêi',
    example: 'We took the subway downtown.',
  },
  bought: {
    word: 'bought',
    meaning: 'comprou / compraram',
    pronunciation: 'bót',
    example: 'I bought a ticket.',
  },
  ticket: {
    word: 'ticket',
    meaning: 'bilhete / passagem',
    pronunciation: 'tí-ket',
    example: 'I bought a ticket for the museum.',
  },
  entrance: {
    word: 'entrance',
    meaning: 'entrada',
    pronunciation: 'ên-trans',
    example: 'We waited near the entrance.',
  },
  explored: {
    word: 'explored',
    meaning: 'explorou / exploraram',
    pronunciation: 'ik-splórd',
    example: 'We explored the old streets.',
  },
  museum: {
    word: 'museum',
    meaning: 'museu',
    pronunciation: 'miu-zí-am',
    example: 'The museum was very interesting.',
  },
  guide: {
    word: 'guide',
    meaning: 'guia',
    pronunciation: 'gáid',
    example: 'The guide explained the history.',
  },
  instead: {
    word: 'instead',
    meaning: 'em vez disso',
    pronunciation: 'in-stéd',
    example: 'We walked instead of taking a taxi.',
  },
  missed: {
    word: 'missed',
    meaning: 'perdeu / perderam',
    pronunciation: 'mist',
    example: 'We missed the bus.',
  },
  workplace: {
    word: 'workplace',
    meaning: 'local de trabalho / ambiente profissional',
    pronunciation: 'uârk-plêiss',
    example: 'My workplace is near my home.',
  },
  employee: {
    word: 'employee',
    meaning: 'funcionário / empregado',
    pronunciation: 'em-plói-í',
    example: 'She is a new employee.',
  },
  manager: {
    word: 'manager',
    meaning: 'gerente / administrador',
    pronunciation: 'mé-ni-djer',
    example: 'My manager is very friendly.',
  },
  colleague: {
    word: 'colleague',
    meaning: 'colega de trabalho',
    pronunciation: 'kó-líig',
    example: 'I had lunch with my colleague.',
  },
  schedule: {
    word: 'schedule',
    meaning: 'horário / programação',
    pronunciation: 'ské-djul',
    example: 'My schedule is very busy today.',
  },
  meeting: {
    word: 'meeting',
    meaning: 'reunião',
    pronunciation: 'mí-ting',
    example: 'We have a meeting at ten.',
  },
  task: {
    word: 'task',
    meaning: 'tarefa',
    pronunciation: 'tásk',
    example: 'I finished an important task.',
  },
  deadline: {
    word: 'deadline',
    meaning: 'prazo final',
    pronunciation: 'déd-láin',
    example: 'The deadline is Friday.',
  },
  completed: {
    word: 'completed',
    meaning: 'concluiu / concluído',
    pronunciation: 'kam-plí-tid',
    example: 'She completed her work on time.',
  },
  break: {
    word: 'break',
    meaning: 'pausa / intervalo',
    pronunciation: 'brêik',
    example: 'We took a short break.',
  },
  tired: {
    word: 'tired',
    meaning: 'cansado / cansada',
    pronunciation: 'táird',
    example: 'I was tired after work.',
  },
  symptom: {
    word: 'symptom',
    meaning: 'sintoma',
    pronunciation: 'símp-tam',
    example: 'A headache is a common symptom.',
  },
  headache: {
    word: 'headache',
    meaning: 'dor de cabeça',
    pronunciation: 'héd-eik',
    example: 'I have a terrible headache.',
  },
  fever: {
    word: 'fever',
    meaning: 'febre',
    pronunciation: 'fí-ver',
    example: 'She has a high fever.',
  },
  cough: {
    word: 'cough',
    meaning: 'tosse',
    pronunciation: 'kóf',
    example: 'He has a bad cough.',
  },
  appointment: {
    word: 'appointment',
    meaning: 'consulta / compromisso marcado',
    pronunciation: 'a-póint-ment',
    example: "I have a doctor's appointment today.",
  },
  medicine: {
    word: 'medicine',
    meaning: 'remédio / medicamento',
    pronunciation: 'mé-di-sin',
    example: 'The doctor gave me some medicine.',
  },
  prescription: {
    word: 'prescription',
    meaning: 'receita médica',
    pronunciation: 'pri-skríp-shan',
    example: 'I need a prescription for this medicine.',
  },
  pain: {
    word: 'pain',
    meaning: 'dor',
    pronunciation: 'pêin',
    example: 'I feel pain in my back.',
  },
  throat: {
    word: 'throat',
    meaning: 'garganta',
    pronunciation: 'thrôut',
    example: 'My throat hurts when I swallow.',
  },
  invite: {
    word: 'invite',
    meaning: 'convidar',
    pronunciation: 'in-váit',
    example: 'I want to invite my friends to the party.',
  },
  available: {
    word: 'available',
    meaning: 'disponível',
    pronunciation: 'a-vêi-la-bol',
    example: 'Are you available this Saturday?',
  },
  concert: {
    word: 'concert',
    meaning: 'show / concerto',
    pronunciation: 'kón-sert',
    example: 'We are going to a concert tonight.',
  },
  movie: {
    word: 'movie',
    meaning: 'filme',
    pronunciation: 'mú-vi',
    example: 'Would you like to watch a movie?',
  },
  join: {
    word: 'join',
    meaning: 'juntar-se / participar',
    pronunciation: 'dj óin',
    example: 'Would you like to join us?',
  },
  suggest: {
    word: 'suggest',
    meaning: 'sugerir',
    pronunciation: 'sâg-djést',
    example: 'I suggest meeting at seven.',
  },
  prefer: {
    word: 'prefer',
    meaning: 'preferir',
    pronunciation: 'pri-fâr',
    example: 'I prefer going to the cinema.',
  },
  meet: {
    word: 'meet',
    meaning: 'encontrar-se / conhecer',
    pronunciation: 'míit',
    example: "Let's meet at the restaurant.",
  },
  cancel: {
    word: 'cancel',
    meaning: 'cancelar',
    pronunciation: 'kén-sel',
    example: "We don't want to cancel our plans.",
  },
  plan: {
    word: 'plan',
    meaning: 'plano / planejar',
    pronunciation: 'plén',
    example: 'We have a plan for the weekend.',
  },
  rest: {
    word: 'rest',
    meaning: 'descansar / descanso',
    pronunciation: 'rést',
    example: 'You should get some rest.',
  },
  recover: {
    word: 'recover',
    meaning: 'recuperar-se',
    pronunciation: 'ri-kâ-ver',
    example: 'I hope you recover soon.',
  },
};

const expressionDictionary: Record<string, Expression> = {
  'just looking': {
    phrase: 'Just looking',
    meaning: 'Só estou olhando / Só estou dando uma olhada',
    pronunciation: 'djâst lú-king',
    example: "I'm just looking, thank you.",
  },
  'try on': {
    phrase: 'Try on',
    meaning: 'Experimentar uma roupa ou calçado',
    pronunciation: 'trái ón',
    example: 'Can I try on this shirt?',
  },
  'how much': {
    phrase: 'How much...?',
    meaning: 'Quanto custa...? / Quanto...?',
    pronunciation: 'háu mâtch',
    example: 'How much is this jacket?',
  },
  'too big': {
    phrase: 'Too big',
    meaning: 'Grande demais',
    pronunciation: 'tuu big',
    example: 'This shirt is too big for me.',
  },
  'too small': {
    phrase: 'Too small',
    meaning: 'Pequeno demais',
    pronunciation: 'tuu smól',
    example: 'These shoes are too small.',
  },
  "i'll take it": {
    phrase: "I'll take it",
    meaning: 'Vou levar / Vou ficar com este',
    pronunciation: 'áil têik it',
    example: "This jacket is perfect. I'll take it.",
  },
  "i'll take them": {
    phrase: "I'll take them",
    meaning: 'Vou levá-los / Vou ficar com eles',
    pronunciation: 'áil têik dhem',
    example: "These jeans fit me well. I'll take them.",
  },
  'fitting room': {
    phrase: 'Fitting room',
    meaning: 'Provador de roupas',
    pronunciation: 'fí-ting ruum',
    example: 'Where is the fitting room?',
  },
  'what size': {
    phrase: 'What size...?',
    meaning: 'Qual tamanho...?',
    pronunciation: 'uót sáiz',
    example: 'What size do you wear?',
  },
  'pay by card': {
    phrase: 'Pay by card',
    meaning: 'Pagar com cartão',
    pronunciation: 'pêi bai kárd',
    example: 'Can I pay by card?',
  },
  'pay in cash': {
    phrase: 'Pay in cash',
    meaning: 'Pagar em dinheiro',
    pronunciation: 'pêi in késh',
    example: 'I usually pay in cash.',
  },
  'more expensive': {
    phrase: 'More expensive',
    meaning: 'Mais caro / Mais cara',
    pronunciation: 'mór ik-spén-siv',
    example: 'This jacket is more expensive than that one.',
  },
  'in my free time': {
    phrase: 'In my free time',
    meaning: 'No meu tempo livre',
    pronunciation: 'in mai frii táim',
    example: 'In my free time, I like reading books.',
  },
  'in my spare time': {
    phrase: 'In my spare time',
    meaning: 'No meu tempo livre',
    pronunciation: 'in mai spér táim',
    example: 'I enjoy drawing in my spare time.',
  },
  'i like': {
    phrase: 'I like',
    meaning: 'Eu gosto de',
    pronunciation: 'ai láik',
    example: 'I like swimming in summer.',
  },
  'i love': {
    phrase: 'I love',
    meaning: 'Eu amo / Eu adoro',
    pronunciation: 'ai lâv',
    example: 'I love playing the guitar.',
  },
  'i enjoy': {
    phrase: 'I enjoy',
    meaning: 'Eu gosto de / Eu aprecio',
    pronunciation: 'ai in-djói',
    example: 'I enjoy cooking with my mother.',
  },
  "i don't like": {
    phrase: "I don't like",
    meaning: 'Eu não gosto de',
    pronunciation: 'ai dount láik',
    example: "I don't like running in the morning.",
  },
  "doesn't like": {
    phrase: "Doesn't like",
    meaning: 'Não gosta de',
    pronunciation: 'dâ-zânt láik',
    example: "My sister doesn't like fishing.",
  },
  'i prefer': {
    phrase: 'I prefer',
    meaning: 'Eu prefiro',
    pronunciation: 'ai pri-fâr',
    example: 'I prefer reading to watching TV.',
  },
  'have fun': {
    phrase: 'Have fun',
    meaning: 'Divertir-se / Divirta-se',
    pronunciation: 'hév fân',
    example: 'We always have fun together.',
  },
  'what do you like to do': {
    phrase: 'What do you like to do?',
    meaning: 'O que você gosta de fazer?',
    pronunciation: 'uót du iu láik tu duu',
    example: 'What do you like to do in your free time?',
  },
  'stay at home': {
    phrase: 'Stay at home',
    meaning: 'Ficar em casa',
    pronunciation: 'stêi ét hôum',
    example: 'I usually stay at home on rainy days.',
  },
  'look outside': {
    phrase: 'Look outside',
    meaning: 'Olhar para fora',
    pronunciation: 'lúk áut-sáid',
    example: 'Look outside! It is raining.',
  },
  'right now': {
    phrase: 'Right now',
    meaning: 'Agora mesmo / neste exato momento',
    pronunciation: 'ráit náu',
    example: 'I am reading a book right now.',
  },
  'listen to music': {
    phrase: 'Listen to music',
    meaning: 'Ouvir música',
    pronunciation: 'lí-sân tu miú-zik',
    example: 'I often listen to music after dinner.',
  },
  'go for a walk': {
    phrase: 'Go for a walk',
    meaning: 'Sair para caminhar / dar uma caminhada',
    pronunciation: 'gôu for a uók',
    example: 'I usually go for a walk in the morning.',
  },
  'a cup of tea': {
    phrase: 'A cup of tea',
    meaning: 'Uma xícara de chá',
    pronunciation: 'a câp âv tii',
    example: 'I would like a cup of tea, please.',
  },
  'wait for': {
    phrase: 'Wait for',
    meaning: 'Esperar por / aguardar',
    pronunciation: 'uêit for',
    example: 'We wait for the bus every morning.',
  },
  'at the moment': {
    phrase: 'At the moment',
    meaning: 'No momento / neste momento',
    pronunciation: 'ét dhâ môu-mânt',
    example: 'It is raining at the moment.',
  },
  'wake up': {
    phrase: 'Wake up',
    meaning: 'Acordar / despertar',
    pronunciation: 'uêik âp',
    example: 'I wake up at six every morning.',
  },
  'get up': {
    phrase: 'Get up',
    meaning: 'Levantar-se / sair da cama',
    pronunciation: 'guét âp',
    example: 'I get up ten minutes after I wake up.',
  },
  'take a shower': {
    phrase: 'Take a shower',
    meaning: 'Tomar banho',
    pronunciation: 'têik a sháu-er',
    example: 'I always take a shower in the morning.',
  },
  'brush my teeth': {
    phrase: 'Brush my teeth',
    meaning: 'Escovar meus dentes',
    pronunciation: 'brâsh mai tiith',
    example: 'I brush my teeth after breakfast.',
  },
  'wash my face': {
    phrase: 'Wash my face',
    meaning: 'Lavar meu rosto',
    pronunciation: 'uósh mai fêis',
    example: 'I wash my face every morning.',
  },
  'get dressed': {
    phrase: 'Get dressed',
    meaning: 'Vestir-se',
    pronunciation: 'guét drést',
    example: 'I get dressed before breakfast.',
  },
  'go to work': {
    phrase: 'Go to work',
    meaning: 'Ir para o trabalho',
    pronunciation: 'gôu tu uârk',
    example: 'I go to work at seven.',
  },
  'have lunch': {
    phrase: 'Have lunch',
    meaning: 'Almoçar',
    pronunciation: 'hév lântch',
    example: 'I usually have lunch at noon.',
  },
  'go home': {
    phrase: 'Go home',
    meaning: 'Ir para casa',
    pronunciation: 'gôu hôum',
    example: 'I go home after work.',
  },
  'go to bed': {
    phrase: 'Go to bed',
    meaning: 'Ir para a cama / ir dormir',
    pronunciation: 'gôu tu béd',
    example: 'I usually go to bed at ten.',
  },
  'every day': {
    phrase: 'Every day',
    meaning: 'Todos os dias',
    pronunciation: 'év-ri dêi',
    example: 'I study English every day.',
  },
  "i'd like": {
    phrase: "I'd like",
    meaning: 'Eu gostaria de / Eu gostaria',
    pronunciation: 'áid láik',
    example: "I'd like some chicken and rice, please.",
  },
  'can i have': {
    phrase: 'Can I have...?',
    meaning: 'Pode me trazer...? / Posso pedir...?',
    pronunciation: 'kén ai hév',
    example: 'Can I have some water, please?',
  },
  'ready to order': {
    phrase: 'Ready to order',
    meaning: 'Pronto para fazer o pedido',
    pronunciation: 'ré-di tu ór-der',
    example: 'Are you ready to order?',
  },
  'anything else': {
    phrase: 'Anything else?',
    meaning: 'Algo mais? / Mais alguma coisa?',
    pronunciation: 'éni-thing éls',
    example: 'Would you like anything else?',
  },
  'for here or to go': {
    phrase: 'For here or to go?',
    meaning: 'Para comer aqui ou para levar?',
    pronunciation: 'for hír or tu gôu',
    example: 'Is that for here or to go?',
  },
  'keep the change': {
    phrase: 'Keep the change',
    meaning: 'Fique com o troco',
    pronunciation: 'kiip dhâ tchêindj',
    example: 'Thank you! Keep the change.',
  },
  'there is': {
    phrase: 'There is',
    meaning: 'Há / existe / tem (singular ou incontável)',
    pronunciation: 'dhér iz',
    example: 'There is a table in the kitchen.',
  },
  'there are': {
    phrase: 'There are',
    meaning: 'Há / existem / tem (plural)',
    pronunciation: 'dhér ár',
    example: 'There are two chairs in the kitchen.',
  },
  'living room': {
    phrase: 'Living room',
    meaning: 'Sala de estar',
    pronunciation: 'lí-ving rum',
    example: 'My family watches TV in the living room.',
  },
  'next to': {
    phrase: 'Next to',
    meaning: 'Ao lado de',
    pronunciation: 'nékst tu',
    example: 'The bed is next to the window.',
  },
  'in front of': {
    phrase: 'In front of',
    meaning: 'Em frente a / na frente de',
    pronunciation: 'in frânt âv',
    example: 'There is a garden in front of my house.',
  },
  'spend time together': {
    phrase: 'Spend time together',
    meaning: 'Passar tempo juntos',
    pronunciation: 'spénd táim tâ-gué-dher',
    example: 'My family likes to spend time together.',
  },
  'help each other': {
    phrase: 'Help each other',
    meaning: 'Ajudar uns aos outros',
    pronunciation: 'hélp iitch â-dher',
    example: 'My brother and I help each other.',
  },
  'have dinner': {
    phrase: 'Have dinner',
    meaning: 'Jantar / fazer a refeição da noite',
    pronunciation: 'hév dí-ner',
    example: 'We have dinner together every evening.',
  },
  "what's up": {
    phrase: "What's up?",
    meaning: 'E aí? / Tudo bem? / O que houve?',
    pronunciation: 'uóts âp',
    example: "Hey, James! What's up?",
  },
  'would you like to': {
    phrase: 'Would you like to...?',
    meaning: 'Você gostaria de...?',
    pronunciation: 'wud iu láik tu',
    example: 'Would you like to go to the cinema?',
  },
  'that sounds great': {
    phrase: 'That sounds great!',
    meaning: 'Isso parece ótimo!',
    pronunciation: 'dhét sáundz grêit',
    example: 'That sounds great! What time?',
  },
  'how about': {
    phrase: 'How about...?',
    meaning: 'Que tal...?',
    pronunciation: 'háu abáut',
    example: 'How about seven o’clock?',
  },
};

const SAVED_WORDS_KEY = '@englishreader_saved_words';
const SAVED_EXPRESSIONS_KEY = '@englishreader_saved_expressions';

const stories: Story[] = [
  {
    id: 'at-the-clothing-store',
    title: 'At the Clothing Store',
    level: 'A1',
    words: [
      'clothes',
      'clothing',
      'store',
      'shirt',
      't-shirt',
      'pants',
      'jeans',
      'shorts',
      'dress',
      'skirt',
      'jacket',
      'coat',
      'shoes',
      'socks',
      'size',
      'medium',
      'large',
      'color',
      'red',
      'blue',
      'green',
      'black',
      'white',
      'yellow',
      'fit',
      'cash',
      'card',
      'pay',
      'cheaper',
      'this',
      'that',
      'these',
      'those',
      'small',
      'expensive',
      'comfortable',
      'buy',
      'favorite',
    ],
    expressions: [
      'just looking',
      'try on',
      'how much',
      'too big',
      'too small',
      "i'll take it",
      "i'll take them",
      'fitting room',
      'what size',
      'pay by card',
      'pay in cash',
      'more expensive',
      "i'd like",
      'can i have',
      'anything else',
    ],
    paragraphs: [
      'Lucas needs to buy some new clothes. He goes to a clothing store near his house.',
      'The store has many different clothes: a yellow dress, a red skirt, a green T-shirt, a black coat, jeans, shorts, and white socks.',
      'Shop assistant: Good morning! Can I help you?',
      "Customer: I'm just looking, thank you.",
      'Lucas looks around the store. He likes a blue shirt because blue is his favorite color.',
      'Customer: How much is this shirt?',
      'Shop assistant: It is twenty dollars. That white shirt is cheaper. It is fifteen dollars.',
      "Customer: I'd like the blue shirt. Can I try on this shirt?",
      'Shop assistant: Of course! What size do you wear?',
      'Customer: I usually wear medium.',
      'Shop assistant: Here you are. The fitting room is next to the shoes.',
      'Lucas tries on the shirt, but it is too small.',
      'Customer: Can I have a large, please?',
      'Shop assistant: Certainly!',
      "Customer: This shirt is comfortable. I'll take it.",
      'Lucas also wants to buy some pants.',
      'Customer: How much are those jeans?',
      'Shop assistant: They are thirty dollars. These black pants are more expensive.',
      'Lucas tries on the black pants, but they are too big. The jeans fit him well.',
      "Customer: These jeans are perfect. I'll take them.",
      'Shop assistant: Anything else? Would you like a jacket?',
      'Customer: No, thank you. Can I pay by card?',
      'Shop assistant: Yes. You can pay by card or pay in cash. Your total is fifty dollars.',
      'Lucas pays for his new clothes and goes home happy.',
    ],
    comprehensionQuestions: [
      {
        question: 'Which shirt is cheaper?',
        options: [
          'The blue shirt.',
          'The white shirt.',
          'The green T-shirt.',
          'Both shirts have the same price.',
        ],
        correctAnswer: 'The white shirt.',
        explanation:
          'A camisa branca custa quinze dólares, enquanto a azul custa vinte. Para comparar características, geralmente acrescentamos "-er" aos adjetivos curtos, como "cheap" → "cheaper" (mais barato). Com adjetivos mais longos, normalmente utilizamos "more", como "expensive" → "more expensive" (mais caro). Utilizamos "than" para indicar o elemento da comparação. Exemplo: "The white shirt is cheaper than the blue shirt" (A camisa branca é mais barata que a azul).',
      },
      {
        question: 'Why does Lucas ask for a large shirt?',
        options: [
          'Because he does not like the color.',
          'Because the shirt is too expensive.',
          'Because the medium shirt is too small.',
          'Because the medium shirt is too big.',
        ],
        correctAnswer: 'Because the medium shirt is too small.',
        explanation:
          'Lucas pede uma camisa tamanho G porque a camisa tamanho M é pequena demais. A palavra "very" intensifica uma característica, enquanto "too" indica excesso nesse contexto. "This shirt is very small" significa "Esta camisa é muito pequena". Já "This shirt is too small" significa "Esta camisa é pequena demais", indicando que seu tamanho não é adequado. A palavra "too" também pode significar "também" em outros contextos, como em "I like blue, too" (Eu também gosto de azul).',
      },
      {
        question: 'Why does Lucas say "I’ll take them" when buying the jeans?',
        options: [
          'Because jeans is grammatically plural.',
          'Because he wants to buy a jacket.',
          'Because jeans is grammatically singular.',
          'Because he wants to buy two shirts.',
        ],
        correctAnswer: 'Because jeans is grammatically plural.',
        explanation:
          'Em inglês, a palavra "jeans" é utilizada no plural, mesmo quando representa uma única peça de roupa. Por isso, utilizamos "them" em vez de "it". O mesmo acontece com "pants" e "shorts". Exemplo: "This shirt is comfortable. I’ll take it" (Esta camisa é confortável. Vou levá-la) e "These jeans are comfortable. I’ll take them" (Esta calça jeans é confortável. Vou levá-la). Para indicar uma única peça de jeans, também podemos utilizar "a pair of jeans".',
      },
    ],
  },
  {
    id: 'my-hobbies',
    title: 'My Hobbies',
    level: 'A1',
    words: [
      'hobby',
      'hobbies',
      'free',
      'time',
      'spare',
      'like',
      'love',
      'enjoy',
      'prefer',
      'favorite',
      'reading',
      'drawing',
      'painting',
      'swimming',
      'running',
      'dancing',
      'singing',
      'traveling',
      'fishing',
      'cooking',
      'playing',
      'watching',
      'music',
      'sport',
      'game',
      'guitar',
      'football',
      'photography',
      'fun',
      'relax',
      'interesting',
      'boring',
      'usually',
      'sometimes',
      'together',
      'family',
      'weekend',
    ],
    expressions: [
      'in my free time',
      'in my spare time',
      'i like',
      'i love',
      'i enjoy',
      "i don't like",
      "doesn't like",
      'i prefer',
      'have fun',
      'what do you like to do',
      'listen to music',
      'go for a walk',
      'every day',
      'spend time together',
    ],
    paragraphs: [
      'My name is Sofia, and I have many hobbies.',
      'In my free time, I like reading books and drawing. Reading is my favorite hobby.',
      'I think photography is interesting, and I love painting in my spare time.',
      'My brother likes playing the guitar and singing. He also enjoys dancing.',
      'Football is his favorite sport, but he sometimes likes to play a game with me at home.',
      "I enjoy swimming in summer, but I don't like running.",
      "My sister loves cooking, but she doesn't like fishing.",
      'My father usually goes fishing on the weekend. He thinks it is fun, but I think it is boring.',
      'I prefer reading to watching TV because books help me relax.',
      'I also listen to music every day. Sometimes I go for a walk in the park.',
      'My family and I love traveling. We always have fun when we travel together.',
      'We have different hobbies, but we like to spend time together.',
      'I think hobbies are important because they make us happy.',
      'What do you like to do in your free time?',
    ],
    comprehensionQuestions: [
      {
        question: 'What is Sofia’s favorite hobby?',
        options: [
          'Swimming.',
          'Photography.',
          'Reading.',
          'Painting.',
        ],
        correctAnswer: 'Reading.',
        explanation:
          'A leitura é o passatempo favorito de Sofia. Em inglês, podemos utilizar a forma "-ing" para representar uma atividade, como em "Reading is my favorite hobby" (A leitura é meu passatempo favorito). Também utilizamos essa forma depois do verbo "enjoy", como em "I enjoy reading" (Gosto de ler). Diferentemente de "I am reading", essas construções não indicam necessariamente uma ação acontecendo neste momento.',
      },
      {
        question: 'Which sentence correctly describes Sofia’s sister?',
        options: [
          'She don’t like fishing.',
          'She doesn’t likes fishing.',
          'She doesn’t like fishing.',
          'She not like fishing.',
        ],
        correctAnswer: 'She doesn’t like fishing.',
        explanation:
          'A irmã de Sofia adora cozinhar, mas não gosta de pescar. No presente simples negativo, utilizamos "don’t" (do not) com "I", "you", "we" e "they", e "doesn’t" (does not) com "he", "she" e "it". Depois de "doesn’t", o verbo principal permanece na sua forma base. Exemplo: "She likes cooking" (Ela gosta de cozinhar) → "She doesn’t like cooking" (Ela não gosta de cozinhar).',
      },
      {
        question: 'Why does Sofia prefer reading to watching TV?',
        options: [
          'Because books help her relax.',
          'Because she doesn’t have a television.',
          'Because her brother likes reading.',
          'Because she thinks books are boring.',
        ],
        correctAnswer: 'Because books help her relax.',
        explanation:
          'Sofia prefere ler a assistir à televisão porque os livros a ajudam a relaxar. Podemos utilizar a estrutura "prefer + atividade + to + atividade" para comparar preferências. Exemplo: "I prefer swimming to running" (Eu prefiro nadar a correr). Também podemos comparar substantivos, como em "I prefer tea to coffee" (Eu prefiro chá a café). Nesse contexto, utilizamos "to", e não "than".',
      },
    ],
  },
  {
    id: 'a-rainy-day',
    title: 'A Rainy Day',
    level: 'A1',
    words: [
      'rain',
      'raining',
      'rainy',
      'sunny',
      'cloudy',
      'windy',
      'storm',
      'cloud',
      'sky',
      'umbrella',
      'wet',
      'dry',
      'hot',
      'cold',
      'warm',
      'cool',
      'spring',
      'summer',
      'autumn',
      'winter',
      'season',
      'outside',
      'inside',
      'stay',
      'read',
      'watch',
      'play',
      'listen',
      'now',
      'today',
      'weather',
      'usually',
      'sometimes',
      'family',
      'garden',
      'window',
      'beautiful',
    ],
    expressions: [
      'stay at home',
      'look outside',
      'right now',
      'listen to music',
      'go for a walk',
      'a cup of tea',
      'wait for',
      'at the moment',
      'wake up',
      'living room',
      'there is',
      'spend time together',
      'every day',
    ],
    paragraphs: [
      'My name is Emma, and spring is my favorite season.',
      'I like spring because the weather is warm and the garden is beautiful. Summer is hot, autumn is cool, and winter is cold.',
      'I usually go for a walk in the park when the weather is sunny.',
      'But today is different. I wake up, go to the window and look outside.',
      'The sky is cloudy, and there is a dark cloud above our house. It is raining and windy outside.',
      'My brother wants to play in the garden, but the ground is wet.',
      'On rainy days, we sometimes go outside with an umbrella, but there is a storm today. We decide to stay at home.',
      'I usually read books in the evening, but I am reading a book right now.',
      'My brother is watching a movie in the living room.',
      'My mother is making a cup of tea, and my father is listening to music.',
      'It is cold outside, but our house is warm and dry.',
      'My family and I are inside at the moment. We like to spend time together.',
      'I do not want to wait for the rain to stop. I am enjoying my day at home.',
      'Not every day is sunny, but every day can be beautiful.',
    ],
    comprehensionQuestions: [
      {
        question: 'Why does Emma decide to stay at home?',
        options: [
          'Because the weather is sunny.',
          'Because she is tired.',
          'Because there is a storm.',
          'Because she needs to study.',
        ],
        correctAnswer: 'Because there is a storm.',
        explanation:
          'Emma decide ficar em casa porque há uma tempestade. Utilizamos "why" para perguntar o motivo de alguma coisa e "because" para explicar esse motivo. Exemplo: "Why are you at home?" (Por que você está em casa?) — "Because it is raining" (Porque está chovendo). A expressão "there is" indica a existência de algo no singular, como em "There is a storm".',
      },
      {
        question: 'What is Emma doing right now?',
        options: [
          'She is walking in the park.',
          'She is reading a book.',
          'She is watching a movie.',
          'She is listening to music.',
        ],
        correctAnswer: 'She is reading a book.',
        explanation:
          'Emma geralmente lê livros à noite, mas está lendo um livro neste momento. Utilizamos o Simple Present para falar de hábitos, como "I usually read books" (Eu geralmente leio livros), e o Present Continuous para ações em andamento, como "I am reading a book right now" (Estou lendo um livro agora mesmo). Expressões como "right now" e "at the moment" são frequentemente utilizadas para indicar ações acontecendo no presente.',
      },
      {
        question: 'Which sentence correctly describes what Emma’s brother is doing?',
        options: [
          'He watching a movie.',
          'He are watching a movie.',
          'He is watch a movie.',
          'He is watching a movie.',
        ],
        correctAnswer: 'He is watching a movie.',
        explanation:
          'O Present Continuous é formado pelo sujeito, pelo verbo "to be" no presente e pelo verbo principal com a terminação "-ing". Utilizamos "am" com "I", "is" com "he", "she" e "it", e "are" com "you", "we" e "they". Exemplos: "I am reading" (Estou lendo), "She is cooking" (Ela está cozinhando) e "They are playing" (Eles estão brincando). Não podemos omitir o verbo "to be" nessa construção.',
      },
    ],
  },
  {
    id: 'my-daily-routine',
    title: 'My Daily Routine',
    level: 'A1',
    words: [
      'wake',
      'get',
      'early',
      'late',
      'shower',
      'brush',
      'teeth',
      'wash',
      'face',
      'lunch',
      'dinner',
      'work',
      'study',
      'sleep',
      'always',
      'usually',
      'often',
      'sometimes',
      'never',
      'before',
      'after',
      'then',
      'noon',
      'midnight',
      'routine',
      'exercise',
      'finish',
      'start',
      'breakfast',
      'coffee',
      'family',
      'morning',
      'together',
    ],
    expressions: [
      'wake up',
      'get up',
      'take a shower',
      'brush my teeth',
      'wash my face',
      'get dressed',
      'go to work',
      'have lunch',
      'go home',
      'go to bed',
      'every day',
      'have dinner',
      'spend time together',
    ],
    paragraphs: [
      'My name is Daniel, and I have a simple daily routine.',
      "I usually wake up at six o'clock in the morning, but I get up at six ten.",
      'I always wash my face, brush my teeth, and take a shower.',
      'Then I get dressed and have breakfast. I often drink coffee in the morning.',
      "I go to work at seven and start work at eight o'clock.",
      'My sister works at a supermarket. She starts work early, too.',
      'I usually have lunch at noon. After lunch, I go back to work.',
      "I finish work at five o'clock and then go home.",
      'I sometimes exercise before dinner.',
      'My family and I always have dinner together. We like to spend time together in the evening.',
      'After dinner, I study English. My sister studies English, too.',
      'I brush my teeth again before I go to bed.',
      'I sometimes go to bed late, but never after midnight.',
      'I usually sleep for eight hours. I follow this routine almost every day.',
    ],
    comprehensionQuestions: [
      {
        question: 'What time does Daniel get up?',
        options: [
          'At six o’clock.',
          'At six ten.',
          'At seven o’clock.',
          'At eight o’clock.',
        ],
        correctAnswer: 'At six ten.',
        explanation:
          'Daniel acorda às seis horas, mas se levanta às seis e dez. A expressão "wake up" significa acordar, enquanto "get up" significa levantar-se da cama. Também utilizamos a preposição "at" para indicar horários específicos. Exemplo: "I wake up at seven, but I get up at seven thirty" (Eu acordo às sete, mas me levanto às sete e meia).',
      },
      {
        question: 'Which sentence correctly describes Daniel’s sister?',
        options: [
          'She study English.',
          'She studies English.',
          'She studying English.',
          'She studys English.',
        ],
        correctAnswer: 'She studies English.',
        explanation:
          'No presente simples afirmativo, geralmente acrescentamos "-s" ao verbo quando utilizamos "he", "she" ou "it". Quando o verbo termina em consoante seguida de "y", como "study", substituímos o "y" por "-ies". Exemplos: "I work" → "She works"; "I study" → "She studies"; "I try" → "He tries". Entretanto, quando existe uma vogal antes do "y", apenas acrescentamos "-s", como em "play" → "plays".',
      },
      {
        question: 'How often does Daniel exercise before dinner?',
        options: [
          'Always.',
          'Never.',
          'Sometimes.',
          'Every day.',
        ],
        correctAnswer: 'Sometimes.',
        explanation:
          'Daniel diz "I sometimes exercise before dinner" (Eu às vezes me exercito antes do jantar). Os advérbios de frequência indicam com que frequência uma atividade acontece: "always" (sempre), "usually" (geralmente), "often" (frequentemente), "sometimes" (às vezes) e "never" (nunca). Geralmente, eles aparecem antes do verbo principal, como em "I always study", mas depois do verbo "to be", como em "I am always tired". A expressão "How often?" significa "Com que frequência?".',
      },
    ],
  },
  {
    id: 'at-the-restaurant',
    title: 'At the Restaurant',
    level: 'A1',
    words: [
      'restaurant',
      'menu',
      'waiter',
      'customer',
      'order',
      'meal',
      'chicken',
      'rice',
      'salad',
      'soup',
      'water',
      'juice',
      'tea',
      'bill',
      'delicious',
      'hungry',
      'thirsty',
      'drink',
      'food',
      'dessert',
      'coffee',
      'ready',
    ],
    expressions: [
      "i'd like",
      'can i have',
      'ready to order',
      'anything else',
      'for here or to go',
      'keep the change',
      'would you like to',
    ],
    paragraphs: [
      "It's lunchtime, and Anna is hungry and thirsty. She goes to a small restaurant.",
      "Waiter: Good afternoon! Here is the menu.",
      "Customer: Thank you! Do you have any soup?",
      "Waiter: Yes, we have chicken soup. Are you ready to order?",
      "Customer: Yes, I'd like some chicken, rice, and a salad, please.",
      "Waiter: What would you like to drink? We have water, juice, and tea.",
      "Customer: Can I have some orange juice, please?",
      "After the meal, Anna feels happy. The food is delicious.",
      "Waiter: Would you like to have some dessert?",
      "Customer: No, thank you. But I'd like a coffee.",
      "Waiter: For here or to go?",
      "Customer: To go, please.",
      "Waiter: Of course! Anything else?",
      "Customer: No, thank you. Can I have the bill, please?",
      "Anna pays for her meal.",
      "Customer: Thank you! Keep the change.",
      "Waiter: Thank you! Have a nice day!",
    ],
    comprehensionQuestions: [
      {
        question: 'What does Anna order for her meal?',
        options: [
          'Some soup and bread.',
          'Some chicken, rice, and a salad.',
          'Some fish and vegetables.',
          'Some chicken and a dessert.',
        ],
        correctAnswer: 'Some chicken, rice, and a salad.',
        explanation:
          'Anna pede frango, arroz e uma salada. Utilizamos "some" para indicar uma quantidade não especificada, como em "some rice" (um pouco de arroz). Já "any" é frequentemente utilizado em perguntas e frases negativas, como "Do you have any soup?" (Vocês têm alguma sopa?). Entretanto, também utilizamos "some" em pedidos educados, como "Can I have some water, please?" (Pode me trazer um pouco de água, por favor?).',
      },
      {
        question: 'What does Anna ask for after refusing dessert?',
        options: [
          'A cup of tea.',
          'A glass of water.',
          'Some orange juice.',
          'A coffee.',
        ],
        correctAnswer: 'A coffee.',
        explanation:
          'Anna recusa a sobremesa e pede um café utilizando "I’d like a coffee". A contração "I’d like" significa "I would like" (Eu gostaria). A palavra "coffee" normalmente é incontável quando falamos da bebida em geral, mas podemos dizer "a coffee" quando pedimos uma xícara ou porção. Exemplo: "Two coffees, please" (Dois cafés, por favor).',
      },
      {
        question: 'What does Anna mean when she says "Keep the change"?',
        options: [
          'The waiter can keep the extra money.',
          'She wants to change her order.',
          'She wants her money back.',
          'She wants a different meal.',
        ],
        correctAnswer: 'The waiter can keep the extra money.',
        explanation:
          'Anna permite que o garçom fique com o troco. A palavra "change" possui diferentes significados dependendo do contexto. Em "Keep the change", significa troco. Em "I want to change my order", significa alterar ou mudar. Já "keep" significa manter, guardar ou ficar com algo. Aprender palavras dentro de diferentes contextos ajuda a compreender seus significados naturais.',
      },
    ],
  },
  {
    id: 'my-house',
    title: 'My House',
    level: 'A1',
    words: [
      'house',
      'bedroom',
      'kitchen',
      'bathroom',
      'room',
      'table',
      'chair',
      'bed',
      'window',
      'door',
      'garden',
      'comfortable',
      'clean',
      'small',
      'behind',
      'between',
      'floor',
      'sofa',
      'family',
      'cook',
      'usually',
      'together',
    ],
    expressions: [
      'there is',
      'there are',
      'living room',
      'next to',
      'in front of',
      'have dinner',
      'spend time together',
    ],
    paragraphs: [
      'I live with my family in a small but comfortable house.',
      'There are three bedrooms, a kitchen, a bathroom, and a living room.',
      'My bedroom is my favorite room. My bed is next to the window, and there is a chair near the door.',
      'In the kitchen, there is a table with four chairs. My mother likes to cook there.',
      'We usually have dinner together in the kitchen.',
      'In the living room, there is a comfortable sofa in front of the television.',
      'The bathroom is between two bedrooms. We always keep the floor clean.',
      'There is a beautiful garden behind our house.',
      'On the weekend, my family and I like to spend time together in the garden.',
      'Our house is not very big, but I love living here.',
    ],
    comprehensionQuestions: [
      {
        question: 'How many bedrooms are there in the house?',
        options: [
          'There is one bedroom.',
          'There are two bedrooms.',
          'There are three bedrooms.',
          'There are four bedrooms.',
        ],
        correctAnswer: 'There are three bedrooms.',
        explanation:
          'A casa possui três quartos. Utilizamos "there is" para indicar a existência de algo no singular e "there are" para o plural. Para fazer perguntas, invertemos a ordem: "Is there a bathroom?" (Há um banheiro?) e "Are there two bedrooms?" (Há dois quartos?). A expressão "how many" é utilizada para perguntar a quantidade de coisas que podemos contar.',
      },
      {
        question: 'Where is the comfortable sofa?',
        options: [
          'Behind the house.',
          'In front of the television.',
          'Next to the kitchen door.',
          'Between two beds.',
        ],
        correctAnswer: 'In front of the television.',
        explanation:
          'O sofá confortável está em frente à televisão. A expressão "in front of" significa em frente a, enquanto "behind" significa atrás de, "next to" significa ao lado de e "between" significa entre. Essas expressões são chamadas de preposições ou locuções prepositivas de lugar e ajudam a descrever a localização de pessoas e objetos.',
      },
      {
        question: 'What does "our house" mean?',
        options: [
          'Minha casa.',
          'A casa deles.',
          'Nossa casa.',
          'Sua casa.',
        ],
        correctAnswer: 'Nossa casa.',
        explanation:
          'A palavra "our" significa nosso ou nossa e indica que algo está relacionado a nós. Observe a diferença entre "we" (nós) e "our" (nosso ou nossa). Exemplo: "We love our house" (Nós amamos nossa casa). Utilizamos "we" como sujeito da frase e "our" antes de um substantivo para indicar posse ou relação.',
      },
    ],
  },
  {
    id: 'my-family',
    title: 'My Family',
    level: 'A1',
    words: [
      'family',
      'mother',
      'father',
      'brother',
      'sister',
      'parents',
      'together',
      'younger',
      'older',
      'live',
      'cook',
      'house',
      'weekend',
      'usually',
      'each',
    ],
    expressions: [
      'spend time together',
      'help each other',
      'have dinner',
    ],
    paragraphs: [
      'My name is Lucas, and I have a wonderful family.',
      'I live with my parents in a small house.',
      'My mother likes to cook, and my father loves music.',
      'I have a younger sister and an older brother.',
      'We each have different hobbies, but we always help each other.',
      'We usually have dinner together in the evening.',
      'On the weekend, we like to spend time together.',
      'I feel happy when I am with my family.',
    ],
    comprehensionQuestions: [
      {
        question: 'Who does Lucas live with?',
        options: [
          'His friends.',
          'His grandparents.',
          'His parents.',
          'His colleagues.',
        ],
        correctAnswer: 'His parents.',
        explanation:
          'Lucas mora com seus pais. No texto, ele utiliza "my parents" (meus pais), pois está falando sobre si mesmo. Na resposta, utilizamos "his parents" (os pais dele), pois estamos falando sobre Lucas. Os possessivos "my", "your", "his", "her", "our" e "their" indicam a quem algo ou alguém está relacionado.',
      },
      {
        question: 'Who is older than Lucas?',
        options: [
          'His brother.',
          'His sister.',
          'His younger sister.',
          'Both his brother and sister.',
        ],
        correctAnswer: 'His brother.',
        explanation:
          'Lucas tem um irmão mais velho e uma irmã mais nova. As palavras "older" e "younger" são comparativos de "old" e "young". Utilizamos "than" para estabelecer uma comparação. Exemplo: "My brother is older than me" (Meu irmão é mais velho do que eu).',
      },
      {
        question: 'What does Lucas usually do with his family in the evening?',
        options: [
          'He plays football.',
          'He visits his friends.',
          'He goes to school.',
          'He has dinner with them.',
        ],
        correctAnswer: 'He has dinner with them.',
        explanation:
          'Lucas geralmente janta com sua família. A palavra "usually" significa geralmente e indica a frequência de uma atividade. Outros advérbios de frequência são "always" (sempre), "often" (frequentemente), "sometimes" (às vezes) e "never" (nunca). Normalmente, esses advérbios aparecem antes do verbo principal, como em "I usually study English" (Eu geralmente estudo inglês).',
      },
    ],
  },
  {
    id: 'walk-in-the-park',
    title: 'A Walk in the Park',
    level: 'A1',
    words: [
      'walk',
      'weather',
      'beautiful',
      'quiet',
      'noticed',
      'enjoying',
    ],
    paragraphs: [
      'Yesterday, I decided to take a walk through the park.',
      'The weather was beautiful, and the streets were quiet.',
      'I noticed many people enjoying the afternoon.',
      'Some people were reading books, while others were talking with their friends.',
      'I sat under a tree and watched the world around me.',
    ],
    comprehensionQuestions: [
      {
        question: 'Where did the narrator go yesterday?',
        options: [
          'To the supermarket.',
          'To the park.',
          'To school.',
          'To the beach.',
        ],
        correctAnswer: 'To the park.',
        explanation:
          'No primeiro parágrafo, o narrador conta que decidiu caminhar pelo parque.',
      },
      {
        question: 'What were some people doing?',
        options: [
          'Playing football.',
          'Buying food.',
          'Reading books.',
          'Riding bicycles.',
        ],
        correctAnswer: 'Reading books.',
        explanation:
          'O quarto parágrafo informa que algumas pessoas estavam lendo livros, enquanto outras conversavam com seus amigos.',
      },
      {
        question: 'What does "quiet" mean in the story?',
        options: [
          'Silencioso.',
          'Perigoso.',
          'Movimentado.',
          'Sujo.',
        ],
        correctAnswer: 'Silencioso.',
        explanation:
          'A palavra "quiet" descreve as ruas como tranquilas e silenciosas, indicando pouco barulho.',
      },
    ],
  },
  {
    id: 'busy-morning',
    title: 'A Busy Morning',
    level: 'A1',
    words: [
      'morning',
      'breakfast',
      'coffee',
      'quickly',
      'ready',
    ],
    paragraphs: [
      'Every morning, I wake up early.',
      'I make breakfast and drink a cup of coffee.',
      'Then, I get dressed quickly.',
      'I check my bag and make sure everything is ready.',
      'Finally, I leave home and start my day.',
    ],
    comprehensionQuestions: [
      {
        question: 'What does the narrator drink in the morning?',
        options: [
          'A cup of tea.',
          'A glass of milk.',
          'A cup of coffee.',
          'A glass of water.',
        ],
        correctAnswer: 'A cup of coffee.',
        explanation:
          'No segundo parágrafo, o narrador conta que prepara o café da manhã e bebe uma xícara de café.',
      },
      {
        question: 'What does the narrator do after breakfast?',
        options: [
          'Gets dressed.',
          'Goes to sleep.',
          'Leaves home.',
          'Reads a book.',
        ],
        correctAnswer: 'Gets dressed.',
        explanation:
          'A palavra "then" significa "então" ou "em seguida". Ela indica que o narrador se veste depois do café da manhã.',
      },
      {
        question: 'What does "quickly" mean in the story?',
        options: [
          'Cuidadosamente.',
          'Lentamente.',
          'Silenciosamente.',
          'Rapidamente.',
        ],
        correctAnswer: 'Rapidamente.',
        explanation:
          'A palavra "quickly" significa "rapidamente" e descreve a maneira como o narrador se veste.',
      },
    ],
  },
  {
    id: 'at-the-supermarket',
    title: 'At the Supermarket',
    level: 'A1',
    words: [
      'supermarket',
      'price',
      'cheap',
      'expensive',
      'buy',
    ],
    paragraphs: [
      'Today, I go to the supermarket to buy some food.',
      'I need milk, bread, eggs, and apples.',
      'I check the price of each product.',
      'Some products are cheap, but others are expensive.',
      'I choose what I need and pay at the checkout.',
    ],
    comprehensionQuestions: [
      {
        question: 'Why does the narrator go to the supermarket?',
        options: [
          'To meet friends.',
          'To buy some food.',
          'To look for a job.',
          'To buy clothes.',
        ],
        correctAnswer: 'To buy some food.',
        explanation:
          'No primeiro parágrafo, o narrador explica que vai ao supermercado para comprar alimentos. A expressão "to buy" indica a finalidade da ação.',
      },
      {
        question: 'What does the narrator check before buying?',
        options: [
          'The color of each product.',
          'The size of the supermarket.',
          'The price of each product.',
          'The opening hours.',
        ],
        correctAnswer: 'The price of each product.',
        explanation:
          'No terceiro parágrafo, o narrador verifica o preço de cada produto. A palavra "each" significa "cada".',
      },
      {
        question: 'What is the opposite of "cheap"?',
        options: [
          'Expensive.',
          'Beautiful.',
          'Small.',
          'Fresh.',
        ],
        correctAnswer: 'Expensive.',
        explanation:
          'A palavra "cheap" significa "barato", enquanto "expensive" significa "caro". São palavras de sentidos opostos, chamadas de antônimos.',
      },
    ],
  },
  {
    id: 'weekend-in-the-countryside',
    title: 'A Weekend in the Countryside',
    level: 'A2',
    words: [
      'countryside',
      'grandparents',
      'arrived',
      'journey',
      'decided',
      'peaceful',
      'fresh',
      'collected',
      'vegetables',
      'although',
      'spent',
      'returned',
    ],
    paragraphs: [
      'Last Friday, my family and I decided to spend the weekend in the countryside.',
      'We visited my grandparents, who live on a small farm far from the city.',
      'The journey took three hours, but we enjoyed the beautiful views along the way. We arrived just before sunset.',
      'The farm was peaceful, and the air was fresh. On Saturday morning, my grandfather showed us his garden.',
      'We collected vegetables together and prepared a delicious lunch. Although the work was tiring, it was a lot of fun.',
      'In the afternoon, we walked near the river and talked about our childhood memories. We spent the evening with our grandparents.',
      'On Sunday, we had breakfast together and returned home. It was a wonderful weekend, and we promised to visit again soon.',
    ],
    comprehensionQuestions: [
      {
        question: 'How long did the journey to the countryside take?',
        options: [
          'One hour.',
          'Two hours.',
          'Three hours.',
          'Four hours.',
        ],
        correctAnswer: 'Three hours.',
        explanation:
          'No terceiro parágrafo, o narrador diz "The journey took three hours". A palavra "took" é o passado irregular de "take" e, nesse contexto, significa "levou" ou "demorou". A expressão "How long" é utilizada para perguntar sobre a duração de algo.',
      },
      {
        question: 'What did the family do after visiting the garden?',
        options: [
          'They returned to the city.',
          'They collected vegetables and prepared lunch.',
          'They went to sleep.',
          'They visited another farm.',
        ],
        correctAnswer: 'They collected vegetables and prepared lunch.',
        explanation:
          'No quinto parágrafo, a família conta que recolheu vegetais e preparou o almoço. Os verbos "collected" e "prepared" estão no Simple Past. São verbos regulares, que recebem a terminação -ed para expressar ações concluídas no passado.',
      },
      {
        question: 'What does "although" express in the story?',
        options: [
          'A reason for something.',
          'A sequence of events.',
          'A contrast between two ideas.',
          'A condition for something to happen.',
        ],
        correctAnswer: 'A contrast between two ideas.',
        explanation:
          'Na frase "Although the work was tiring, it was a lot of fun", a palavra "although" significa "embora" ou "apesar de". Ela estabelece um contraste: embora o trabalho fosse cansativo, foi muito divertido. Diferentemente de "because", que indica uma causa, "although" apresenta ideias contrastantes.',
      },
    ],
  },
  {
    id: 'a-day-in-the-city',
    title: 'A Day in the City',
    level: 'A2',
    words: [
      'downtown',
      'crowded',
      'station',
      'subway',
      'bought',
      'ticket',
      'entrance',
      'explored',
      'museum',
      'guide',
      'instead',
      'missed',
    ],
    paragraphs: [
      'Last Saturday, my sister and I spent the day downtown.',
      'The streets were crowded, so we decided to take the subway instead of a taxi.',
      'We walked to the station and bought a ticket each.',
      'When we arrived at the museum, we waited near the entrance.',
      'A friendly guide welcomed us and showed us the most interesting rooms.',
      'We explored the museum for two hours and learned many things about the city.',
      'After lunch, we wanted to take the bus, but we missed it. Instead, we walked through the city center and enjoyed the afternoon.',
      'It was a busy day, but we had a wonderful time together.',
    ],
    comprehensionQuestions: [
      {
        question: 'Why did they decide to take the subway?',
        options: [
          'Because the streets were crowded.',
          'Because the museum was closed.',
          'Because they missed the train.',
          'Because they wanted to visit a station.',
        ],
        correctAnswer: 'Because the streets were crowded.',
        explanation:
          'No segundo parágrafo, a palavra "so" conecta uma situação à sua consequência. As ruas estavam lotadas, por isso decidiram pegar o metrô. "Because" apresenta a causa, enquanto "so" apresenta a consequência. Exemplo: "I was tired, so I went home" (Eu estava cansado, por isso fui para casa).',
      },
      {
        question: 'Where did they wait when they arrived at the museum?',
        options: [
          'Inside the subway station.',
          'Behind the museum.',
          'Near the entrance.',
          'Across the street.',
        ],
        correctAnswer: 'Near the entrance.',
        explanation:
          'No quarto parágrafo, eles esperaram perto da entrada. A palavra "near" significa "perto de", enquanto "behind" significa "atrás de" e "across the street" significa "do outro lado da rua". Observe também o uso de "arrived at" para indicar a chegada a um local específico.',
      },
      {
        question: 'What did they do instead of taking the bus?',
        options: [
          'They took a taxi.',
          'They walked through the city center.',
          'They returned to the museum.',
          'They waited for another bus.',
        ],
        correctAnswer: 'They walked through the city center.',
        explanation:
          'Como perderam o ônibus, decidiram caminhar pelo centro da cidade. A expressão "instead of" significa "em vez de" e, quando seguida de um verbo, normalmente utilizamos a forma -ing. Exemplo: "I walked instead of driving" (Eu caminhei em vez de dirigir). Já "instead", utilizado sozinho, pode significar "em vez disso".',
      },
    ],
  },
  {
    id: 'a-day-at-work',
    title: 'A Day at Work',
    level: 'A2',
    words: [
      'workplace',
      'employee',
      'manager',
      'colleague',
      'arrived',
      'schedule',
      'meeting',
      'task',
      'deadline',
      'completed',
      'break',
      'tired',
    ],
    paragraphs: [
      'Emma is an employee at a small company in the city.',
      'She arrived at her workplace at eight o’clock and checked her schedule for the day.',
      'Her manager asked her to prepare a report before the afternoon meeting.',
      'Emma worked with a colleague to finish an important task.',
      'They had a short break and talked about their plans for the weekend.',
      'After lunch, Emma checked the report and completed it before the deadline.',
      'At the end of the day, she was tired, but she felt happy because she had done a good job.',
    ],
    comprehensionQuestions: [
      {
        question: 'What did Emma’s manager ask her to do?',
        options: [
          'To organize a meeting.',
          'To contact a customer.',
          'To prepare a report.',
          'To change her schedule.',
        ],
        correctAnswer: 'To prepare a report.',
        explanation:
          'No terceiro parágrafo, o gerente pediu que Emma preparasse um relatório. A estrutura "ask someone to do something" significa pedir que alguém faça algo. Exemplo: "I asked him to help me" (Eu pedi que ele me ajudasse). Nesse contexto, "ask" significa pedir, e não perguntar.',
      },
      {
        question: 'When did Emma complete the report?',
        options: [
          'Before the deadline.',
          'After the deadline.',
          'During her break.',
          'Before arriving at work.',
        ],
        correctAnswer: 'Before the deadline.',
        explanation:
          'Emma concluiu o relatório antes do prazo. A palavra "deadline" significa prazo final. A expressão "before the deadline" significa antes do prazo, enquanto "after the deadline" significa depois do prazo. Outra expressão comum no ambiente profissional é "meet a deadline", que significa cumprir um prazo.',
      },
      {
        question: 'Why did Emma feel happy at the end of the day?',
        options: [
          'Because she received a promotion.',
          'Because she finished work early.',
          'Because she had a long break.',
          'Because she had done a good job.',
        ],
        correctAnswer: 'Because she had done a good job.',
        explanation:
          'Emma estava feliz porque havia feito um bom trabalho. A estrutura "had done" está no Past Perfect, formado por "had" seguido do particípio passado do verbo. Nesse caso, indica que o bom trabalho aconteceu antes de ela se sentir feliz. Observe também que "do a good job" significa fazer um bom trabalho.',
      },
    ],
  },
  {
    id: 'a-visit-to-the-doctor',
    title: 'A Visit to the Doctor',
    level: 'A2',
    words: [
      'symptom',
      'headache',
      'fever',
      'cough',
      'appointment',
      'medicine',
      'prescription',
      'pain',
      'throat',
      'rest',
      'recover',
      'break',
      'tired',
    ],
    paragraphs: [
      'Last Monday, Daniel woke up with a terrible headache and a sore throat.',
      'He also had a fever and a bad cough, so he decided to make a doctor’s appointment.',
      'At the clinic, the doctor asked him about his symptoms and where he felt pain.',
      'Daniel explained that his throat hurt and that he had been feeling tired for two days.',
      'The doctor examined him and wrote a prescription for some medicine.',
      'She told him to get plenty of rest and drink enough water.',
      'Daniel followed her advice, took a break from work and stayed home for a few days.',
      'Soon, he began to feel better and hoped to recover completely before the weekend.',
    ],
    comprehensionQuestions: [
      {
        question: 'Why did Daniel decide to make a doctor’s appointment?',
        options: [
          'Because he needed a new job.',
          'Because he was feeling sick.',
          'Because he wanted to visit a friend.',
          'Because he had a routine examination.',
        ],
        correctAnswer: 'Because he was feeling sick.',
        explanation:
          'Daniel estava com dor de cabeça, dor de garganta, febre e tosse. Em inglês, utilizamos "have" para descrever muitos sintomas, como "I have a headache" (Estou com dor de cabeça) e "I have a fever" (Estou com febre). A expressão "make an appointment" significa marcar uma consulta ou um compromisso.',
      },
      {
        question: 'How long had Daniel been feeling tired?',
        options: [
          'For two weeks.',
          'For three days.',
          'For one month.',
          'For two days.',
        ],
        correctAnswer: 'For two days.',
        explanation:
          'Daniel explicou que estava se sentindo cansado havia dois dias. A estrutura "had been feeling" está no Past Perfect Continuous, utilizado para indicar uma ação ou situação que vinha acontecendo antes de outro momento no passado. Observe também a diferença entre "for", que indica duração, como "for two days", e "since", que indica o início de uma situação, como "since Monday".',
      },
      {
        question: 'What did the doctor tell Daniel to do?',
        options: [
          'Exercise and go back to work.',
          'Get plenty of rest and drink enough water.',
          'Go to the supermarket.',
          'Stay awake during the night.',
        ],
        correctAnswer: 'Get plenty of rest and drink enough water.',
        explanation:
          'A médica orientou Daniel a descansar bastante e beber água suficiente. A estrutura "tell someone to do something" é utilizada para transmitir instruções ou orientações. A expressão "plenty of" significa bastante ou uma quantidade abundante, enquanto "enough" significa suficiente. Exemplo: "I have enough time" (Eu tenho tempo suficiente).',
      },
    ],
  },
  {
    id: 'making-plans-with-friends',
    title: 'Making Plans with Friends',
    level: 'A2',
    words: [
      'invite',
      'available',
      'concert',
      'movie',
      'join',
      'suggest',
      'prefer',
      'meet',
      'cancel',
      'plan',
    ],
    expressions: [
      "what's up",
      'would you like to',
      'that sounds great',
      'how about',
    ],
    paragraphs: [
      "Emma sent a message to her friend James on Friday afternoon.",
      "Emma: Hi, James! What's up?",
      "James: Not much! How are you?",
      "Emma: I'm planning to go to the cinema this Saturday. Would you like to join me?",
      "James: That sounds great! I'm going to a concert tonight, but I'm available on Saturday evening.",
      "Emma: Perfect! How about seven o'clock?",
      "James: Sounds good! Do you want to watch a comedy movie?",
      "Emma: I'd prefer an action movie, but a comedy is fine too.",
      "James: Great! I suggest we meet in front of the cinema at half past six.",
      "Emma: Perfect! I'll invite Sarah too. I think she would like to come.",
      "James: Good idea! We have a plan, then.",
      "Emma: Let me know if you need to cancel. See you on Saturday!",
    ],
    comprehensionQuestions: [
      {
        question: 'Why does Emma say "Would you like to join me?"',
        options: [
          'To ask for directions.',
          'To invite James to the cinema.',
          'To cancel her plans.',
          'To ask James for help.',
        ],
        correctAnswer: 'To invite James to the cinema.',
        explanation:
          'A expressão "Would you like to...?" é uma maneira educada de fazer convites. Diferentemente de "Do you want to...?", que significa "Você quer...?", ela transmite um tom mais gentil. Exemplo: "Would you like to have dinner with us?" (Você gostaria de jantar conosco?).',
      },
      {
        question: 'What does Emma mean when she says "I’d prefer an action movie"?',
        options: [
          'She does not like movies.',
          'She wants to cancel the invitation.',
          'She would rather watch an action movie.',
          'She has already watched the movie.',
        ],
        correctAnswer: 'She would rather watch an action movie.',
        explanation:
          'Emma está expressando sua preferência por um filme de ação. A contração "I’d", nesse contexto, significa "I would". Tanto "I would prefer" quanto "I would rather" são utilizados para expressar preferências. Observe a diferença: "I would prefer to stay home" e "I would rather stay home" significam "Eu preferiria ficar em casa", mas após "would rather" não utilizamos "to".',
      },
      {
        question: 'What time did Emma and James agree to meet?',
        options: [
          'At seven thirty.',
          'At six o’clock.',
          'At seven o’clock.',
          'At six thirty.',
        ],
        correctAnswer: 'At six thirty.',
        explanation:
          'James sugeriu que se encontrassem às seis e meia, antes do horário proposto para o cinema. A expressão "half past six" significa 6:30. Em inglês, "quarter past six" significa 6:15, enquanto "quarter to seven" significa 6:45. Observe também que utilizamos a preposição "at" antes de horários específicos.',
      },
    ],
  },
];


export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [selectedExpression, setSelectedExpression] = useState<Expression | null>(null);
  const [currentStory, setCurrentStory] = useState<Story>(stories[0]);
  const [selectedLevel, setSelectedLevel] = useState<EnglishLevel>('A1');
  const filteredStories = stories.filter(
    (story) => story.level === selectedLevel
  );
  const selectLevel = (level: EnglishLevel) => {
    setSelectedLevel(level);

    const levelStories = stories.filter(
      (story) => story.level === level
    );

    if (levelStories.length > 0) {
      setCurrentStory(levelStories[0]);
      setSelectedWord(null);
    }

    setReviewActive(false);
    setReviewFinished(false);
  };
  const getLevelStoryCount = (level: EnglishLevel) => {
    return stories.filter((story) => story.level === level).length;
  };
  const [savedWords, setSavedWords] = useState<string[]>([]);
  const [savedExpressions, setSavedExpressions] = useState<string[]>([]);
  const [searchSavedWords, setSearchSavedWords] = useState('');
  const [searchSavedExpressions, setSearchSavedExpressions] = useState('');
  const normalizeSearchText = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[\s-]/g, '');
  };

  const normalizedSearch = normalizeSearchText(searchSavedWords);

  const filteredSavedWords = savedWords.filter((word) =>
    normalizeSearchText(word).includes(normalizedSearch)
  );
  const filteredSavedExpressions = savedExpressions.filter((expression) =>
    expression.toLowerCase().includes(searchSavedExpressions.trim().toLowerCase())
  );
  const [reviewActive, setReviewActive] = useState(false);
  const [reviewWords, setReviewWords] = useState<string[]>([]);
  const [reviewExpressions, setReviewExpressions] = useState<string[]>([]);
  const [expressionReviewActive, setExpressionReviewActive] = useState(false);
  const [expressionReviewIndex, setExpressionReviewIndex] = useState(0);
  const [expressionReviewScore, setExpressionReviewScore] = useState(0);
  const [expressionReviewAnswer, setExpressionReviewAnswer] = useState<string | null>(null);
  const [expressionReviewOptions, setExpressionReviewOptions] = useState<string[]>([]);
  const [expressionReviewFinished, setExpressionReviewFinished] = useState(false);
  const [comprehensionActive, setComprehensionActive] = useState(false);
  const [comprehensionIndex, setComprehensionIndex] = useState(0);
  const [comprehensionScore, setComprehensionScore] = useState(0);
  const [comprehensionAnswer, setComprehensionAnswer] = useState<string | null>(null);
  const [comprehensionOptions, setComprehensionOptions] = useState<string[]>([]);
  const [comprehensionFinished, setComprehensionFinished] = useState(false);
  const [comprehensionStory, setComprehensionStory] = useState<Story | null>(null);
  const comprehensionQuestions =
    comprehensionStory?.comprehensionQuestions ?? [];

  const currentComprehensionQuestion =
    comprehensionQuestions[comprehensionIndex];
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewAnswer, setReviewAnswer] = useState<string | null>(null);
  const [reviewScore, setReviewScore] = useState(0);
  const [reviewOptions, setReviewOptions] = useState<string[]>([]);
  const [reviewFinished, setReviewFinished] = useState(false);

  useEffect(() => {
    loadSavedWords();
    loadSavedExpressions();
  }, []);

  const normalizeWordKey = (word: string) => {
    return word.trim().toLowerCase();
  };

  const loadSavedWords = async () => {
    try {
      const saved = await AsyncStorage.getItem(SAVED_WORDS_KEY);

      if (saved) {
        const parsedWords: string[] = JSON.parse(saved);

        const normalizedWords = [
          ...new Set(
            parsedWords.map((word) => normalizeWordKey(word))
          ),
        ];

        setSavedWords(normalizedWords);
      }
    } catch (error) {
      console.log('Erro ao carregar palavras:', error);
    }
  };

  const loadSavedExpressions = async () => {
    try {
      const saved = await AsyncStorage.getItem(SAVED_EXPRESSIONS_KEY);

      if (saved) {
        setSavedExpressions(JSON.parse(saved));
      }
    } catch (error) {
      console.log('Erro ao carregar expressões:', error);
    }
  };

  const saveWordsToStorage = async (newSavedWords: string[]) => {
    try {
      await AsyncStorage.setItem(
        SAVED_WORDS_KEY,
        JSON.stringify(newSavedWords)
      );
    } catch (error) {
      console.log('Erro ao salvar palavras:', error);
    }
  };

  const saveExpressionsToStorage = async (newSavedExpressions: string[]) => {
    try {
      await AsyncStorage.setItem(
        SAVED_EXPRESSIONS_KEY,
        JSON.stringify(newSavedExpressions)
      );
    } catch (error) {
      console.log('Erro ao salvar expressões:', error);
    }
  };

  const selectWord = (word: string) => {
    setSelectedWord(words[word]);
    setSelectedExpression(null);
  };

  const selectExpression = (expression: string) => {
    const normalizedExpression = expression
      .toLowerCase()
      .replace(/[?!.\s]+$/g, '');

    const foundExpression = expressionDictionary[normalizedExpression];

    if (!foundExpression) return;

    setSelectedExpression(foundExpression);
    setSelectedWord(null);
  };

  const removeSavedWord = async (word: string) => {
    const newSavedWords = savedWords.filter(
      (savedWord) => savedWord !== word
    );

    setSavedWords(newSavedWords);
    await saveWordsToStorage(newSavedWords);
  };

  const toggleSavedWord = async () => {
    if (!selectedWord) return;

    const wordKey = normalizeWordKey(selectedWord.word);

    let newSavedWords: string[];

    if (savedWords.includes(wordKey)) {
      newSavedWords = savedWords.filter(
        (word) => word !== wordKey
      );
    } else {
      newSavedWords = [...savedWords, wordKey];
    }

    setSavedWords(newSavedWords);
    await saveWordsToStorage(newSavedWords);
  };

  const toggleSavedExpression = async () => {
    if (!selectedExpression) return;

    let newSavedExpressions: string[];

    if (savedExpressions.includes(selectedExpression.phrase)) {
      newSavedExpressions = savedExpressions.filter(
        (expression) => expression !== selectedExpression.phrase
      );
    } else {
      newSavedExpressions = [
        ...savedExpressions,
        selectedExpression.phrase,
      ];
    }

    setSavedExpressions(newSavedExpressions);
    await saveExpressionsToStorage(newSavedExpressions);
  };

  const toggleSavedExpressionFromList = async (expression: string) => {
    const newSavedExpressions = savedExpressions.filter(
      (item) => item !== expression
    );

    setSavedExpressions(newSavedExpressions);
    await saveExpressionsToStorage(newSavedExpressions);
  };

  const isSaved = selectedWord
    ? savedWords.includes(normalizeWordKey(selectedWord.word))
    : false;

  const generateReviewOptions = (correctMeaning: string) => {
    const otherMeanings = Object.values(words)
      .map((word) => word.meaning)
      .filter((meaning) => meaning !== correctMeaning);

    const shuffledMeanings = otherMeanings.sort(
      () => Math.random() - 0.5
    );

    const options = [
      correctMeaning,
      ...shuffledMeanings.slice(0, 3),
    ];

    return options.sort(() => Math.random() - 0.5);
  };

  const generateExpressionReviewOptions = (correctMeaning: string) => {
    const otherMeanings = Object.values(expressionDictionary)
      .map((expression) => expression.meaning)
      .filter((meaning) => meaning !== correctMeaning);

    const shuffledMeanings = [...new Set(otherMeanings)]
      .sort(() => Math.random() - 0.5);

    const options = [
      correctMeaning,
      ...shuffledMeanings.slice(0, 3),
    ];

    return options.sort(() => Math.random() - 0.5);
  };

  const shuffleComprehensionOptions = (options: string[]) => {
    const shuffledOptions = [...options];

    for (let i = shuffledOptions.length - 1; i > 0; i--) {
      const randomIndex = Math.floor(Math.random() * (i + 1));

      [shuffledOptions[i], shuffledOptions[randomIndex]] = [
        shuffledOptions[randomIndex],
        shuffledOptions[i],
      ];
    }

    return shuffledOptions;
  };

  const answerComprehension = (answer: string) => {
    if (comprehensionAnswer !== null) return;

    const currentQuestion =
      comprehensionStory?.comprehensionQuestions?.[comprehensionIndex];

    if (!currentQuestion) return;

    setComprehensionAnswer(answer);

    if (answer === currentQuestion.correctAnswer) {
      setComprehensionScore((previousScore) => previousScore + 1);
    }
  };

  const nextComprehension = () => {
    if (comprehensionAnswer === null) return;

    const questions = comprehensionStory?.comprehensionQuestions;

    if (!questions?.length) return;

    const nextIndex = comprehensionIndex + 1;

    if (nextIndex >= questions.length) {
      setComprehensionActive(false);
      setComprehensionFinished(true);
      setComprehensionAnswer(null);
      return;
    }

    setComprehensionIndex(nextIndex);
    setComprehensionAnswer(null);

    setComprehensionOptions(
      shuffleComprehensionOptions(
        questions[nextIndex].options
      )
    );
  };

  const startComprehension = (story: Story) => {
    if (!story.comprehensionQuestions?.length) {
      alert('Esta história ainda não possui exercícios de compreensão.');
      return;
    }

    setComprehensionStory(story);
    setComprehensionIndex(0);
    setComprehensionScore(0);
    setComprehensionAnswer(null);
    setComprehensionFinished(false);

    setComprehensionOptions(
      shuffleComprehensionOptions(
        story.comprehensionQuestions[0].options
      )
    );

    setReviewActive(false);
    setReviewFinished(false);
    setExpressionReviewActive(false);
    setExpressionReviewFinished(false);

    setComprehensionActive(true);
  };

  const startExpressionReview = () => {
    if (savedExpressions.length === 0) {
      alert('Salve algumas expressões antes de começar a revisão!');
      return;
    }

    const firstExpression = Object.values(expressionDictionary).find(
      (item) => item.phrase === savedExpressions[0]
    );

    if (!firstExpression) return;

    setReviewExpressions([...savedExpressions]);
    setExpressionReviewIndex(0);
    setExpressionReviewScore(0);
    setExpressionReviewFinished(false);
    setExpressionReviewAnswer(null);

    setExpressionReviewOptions(
      generateExpressionReviewOptions(firstExpression.meaning)
    );

    setReviewActive(false);
    setComprehensionActive(false);
    setComprehensionFinished(false);
    setExpressionReviewActive(true);
  };

  const answerExpressionReview = (answer: string) => {
    if (expressionReviewAnswer !== null) return;

    const currentExpression = Object.values(expressionDictionary).find(
      (item) => item.phrase === reviewExpressions[expressionReviewIndex]
    );

    if (!currentExpression) return;

    setExpressionReviewAnswer(answer);

    if (answer === currentExpression.meaning) {
      setExpressionReviewScore((previousScore) => previousScore + 1);
    }
  };

  const nextExpressionReview = () => {
    if (expressionReviewAnswer === null) return;

    const nextIndex = expressionReviewIndex + 1;

    if (nextIndex >= reviewExpressions.length) {
      setExpressionReviewFinished(true);
      return;
    }

    const nextExpression = Object.values(expressionDictionary).find(
      (item) => item.phrase === reviewExpressions[nextIndex]
    );

    if (!nextExpression) return;

    setExpressionReviewIndex(nextIndex);
    setExpressionReviewAnswer(null);

    setExpressionReviewOptions(
      generateExpressionReviewOptions(nextExpression.meaning)
    );
  };

  const startReview = () => {
    if (savedWords.length === 0) {
      alert('Salve algumas palavras antes de começar a revisão!');
      return;
    }

    setReviewWords([...savedWords]);
    setReviewIndex(0);
    setReviewScore(0);
    setReviewFinished(false);
    setReviewAnswer(null);

    const firstWord = words[savedWords[0]];
    setReviewOptions(generateReviewOptions(firstWord.meaning));
    setExpressionReviewActive(false);
    setComprehensionActive(false);
    setComprehensionFinished(false);
    setReviewActive(true);
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ThemedText type="title" style={styles.title}>
            English Reader
          </ThemedText>

          <ThemedText style={styles.subtitle}>
            Read. Learn. Remember.
          </ThemedText>

          <ThemedView
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              marginBottom: 24,
            }}
          >
            {englishLevels.map((level) => {
              const levelColor =
                level === 'A1' || level === 'A2'
                  ? '#279B68'
                  : level === 'B1' || level === 'B2'
                    ? '#3986D7'
                    : '#9A6BD6';

              const isSelected = selectedLevel === level;
              const storyCount = getLevelStoryCount(level);

              return (
                <Pressable
                  key={level}
                  onPress={() => selectLevel(level)}
                  style={{
                    width: '48%',
                    padding: 14,
                    marginBottom: 12,
                    borderRadius: 14,
                    borderWidth: 2,
                    borderColor: levelColor,
                    backgroundColor: isSelected
                      ? levelColor
                      : isDark
                        ? '#202B36'
                        : '#FFFFFF',
                  }}
                >
                  <ThemedText
                    style={{
                      fontSize: 22,
                      fontWeight: 'bold',
                      color: isSelected
                        ? '#FFFFFF'
                        : levelColor,
                    }}
                  >
                    {level}
                  </ThemedText>

                  <ThemedText
                    style={{
                      fontSize: 13,
                      color: isSelected
                        ? '#FFFFFF'
                        : undefined,
                    }}
                  >
                    {levelNames[level]}
                  </ThemedText>

                  <ThemedText
                    style={{
                      fontSize: 11,
                      marginTop: 6,
                      color: isSelected
                        ? '#FFFFFF'
                        : undefined,
                    }}
                  >
                    {storyCount > 0
                      ? `${storyCount} histórias`
                      : 'Em breve'}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ThemedView>

          {filteredStories.length > 0 ? (
            <>
              <ThemedView style={styles.levelBox}>
                <ThemedText type="small">
                  {currentStory.level} · {levelNames[currentStory.level]}
                </ThemedText>
              </ThemedView>

              <ThemedText type="title" style={styles.storyTitle}>
                {currentStory.title}
              </ThemedText>

              <ThemedView style={styles.storySelector}>
                {filteredStories.map((story) => (
                  <Pressable
                    key={story.id}
                    onPress={() => {
                      setCurrentStory(story);
                      setSelectedWord(null);
                      setReviewActive(false);
                      setReviewFinished(false);
                    }}
                    style={[
                      styles.storyButton,
                      currentStory.id === story.id && [
                        styles.storyButtonActive,
                        {
                          backgroundColor: isDark ? '#26364A' : '#DCEBFF',
                          borderColor: isDark ? '#668DB8' : '#3973C6',
                        },
                      ],
                    ]}
                  >
                    <ThemedText style={styles.storyButtonText}>
                      {story.title}
                    </ThemedText>
                  </Pressable>
                ))}
              </ThemedView>

              {currentStory.paragraphs.map((paragraph, paragraphIndex) => {
                const expressionKeys = (currentStory.expressions ?? [])
                  .map(expression => expression.toLowerCase().replace(/[’‘]/g, "'"))
                  .filter(expression => expressionDictionary[expression])
                  .sort((a, b) => b.length - a.length);

                const escapeRegex = (value: string) =>
                  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

                const expressionPatterns = expressionKeys.map(expression =>
                  expression
                    .split(/\s+/)
                    .map(escapeRegex)
                    .join('\\s+')
                );

                const wordPatterns = currentStory.words.map(escapeRegex);

                const clickablePattern = [
                  ...expressionPatterns,
                  ...wordPatterns,
                ].join('|');

                const parts = paragraph.split(
                  new RegExp(
                    `(\\b(?:${clickablePattern})\\b[.,!?;:]*)`,
                    'gi'
                  )
                );

                return (
                  <ThemedView
                    key={paragraphIndex}
                    style={styles.paragraph}
                  >
                    {parts.map((part, partIndex) => {
                      const partKey = part
                        .toLowerCase()
                        .replace(/[.,!?;:]+$/, '')
                        .replace(/[’‘]/g, "'")
                        .replace(/\s+/g, ' ');

                      const expressionKey = expressionKeys.find(
                        expression => expression === partKey
                      );

                      if (
                        expressionKey &&
                        expressionDictionary[expressionKey]
                      ) {
                        return (
                          <Pressable
                            key={partIndex}
                            onPress={() => selectExpression(expressionKey)}
                            style={[
                              styles.inlineWord,
                              {
                                backgroundColor: isDark ? '#293747' : '#EAF2FF',
                                borderColor: isDark ? '#465A70' : '#C5D9F5',
                              },
                            ]}
                          >
                            <ThemedText style={styles.word}>
                              {part}
                            </ThemedText>
                          </Pressable>
                        );
                      }

                      if (
                        currentStory.words.includes(partKey) &&
                        words[partKey]
                      ) {
                        return (
                          <Pressable
                            key={partIndex}
                            onPress={() => selectWord(partKey)}
                            style={[
                              styles.inlineWord,
                              {
                                backgroundColor: isDark ? '#293747' : '#EAF2FF',
                                borderColor: isDark ? '#465A70' : '#C5D9F5',
                              },
                            ]}
                          >
                            <ThemedText style={styles.word}>
                              {part}
                            </ThemedText>
                          </Pressable>
                        );
                      }

                      return (
                        <ThemedText
                          key={partIndex}
                          style={styles.storyText}
                        >
                          {part}
                        </ThemedText>
                      );
                    })}
                  </ThemedView>
                );
              })}
              {(currentStory.comprehensionQuestions?.length ?? 0) > 0 && (
                <Pressable
                  onPress={() => startComprehension(currentStory)}
                  style={styles.saveButton}
                >
                  <ThemedText>
                    📝 Testar minha compreensão
                  </ThemedText>
                </Pressable>
              )}
            </>
          ) : (
            <ThemedView
              style={{
                padding: 24,
                borderRadius: 14,
                alignItems: 'center',
                marginBottom: 24,
                backgroundColor: isDark ? '#202B36' : '#F0F4F8',
              }}
            >
              <ThemedText
                style={{
                  fontSize: 20,
                  fontWeight: 'bold',
                  marginBottom: 8,
                }}
              >
                Conteúdo em breve
              </ThemedText>

              <ThemedText style={{ textAlign: 'center' }}>
                Estamos preparando novas histórias para este nível.
              </ThemedText>
            </ThemedView>
          )}

          {selectedWord && (
            <ThemedView style={styles.dictionaryBox}>
              <ThemedText type="subtitle">
                {selectedWord.word}
              </ThemedText>

              <ThemedText style={styles.pronunciation}>
                / {selectedWord.pronunciation} /
              </ThemedText>

              <ThemedText style={styles.meaning}>
                {selectedWord.meaning}
              </ThemedText>

              <ThemedText style={styles.exampleTitle}>
                Example:
              </ThemedText>

              <ThemedText>
                {selectedWord.example}
              </ThemedText>

              <Pressable
                onPress={() => Speech.speak(selectedWord.word, { language: 'en-US' })}
                style={styles.audioButton}
              >
                <ThemedText>
                  🔊 Listen
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={toggleSavedWord}
                style={styles.saveButton}
              >
                <ThemedText>
                  {isSaved
                    ? '⭐ Palavra salva'
                    : '☆ Salvar palavra'}
                </ThemedText>
              </Pressable>
            </ThemedView>
          )}

          {selectedExpression && (
            <ThemedView style={styles.dictionaryBox}>
              <ThemedText type="subtitle">
                {selectedExpression.phrase}
              </ThemedText>

              <ThemedText style={styles.pronunciation}>
                / {selectedExpression.pronunciation} /
              </ThemedText>

              <ThemedText style={styles.meaning}>
                {selectedExpression.meaning}
              </ThemedText>

              <ThemedText style={styles.exampleTitle}>
                Example:
              </ThemedText>

              <ThemedText>
                {selectedExpression.example}
              </ThemedText>

              <Pressable
                onPress={() =>
                  Speech.speak(selectedExpression.phrase, {
                    language: 'en-US',
                  })
                }
                style={styles.audioButton}
              >
                <ThemedText>
                  🔊 Listen
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={toggleSavedExpression}
                style={styles.saveButton}
              >
                <ThemedText>
                  {savedExpressions.includes(selectedExpression.phrase)
                    ? '⭐ Expressão salva'
                    : '☆ Salvar expressão'}
                </ThemedText>
              </Pressable>
            </ThemedView>
          )}

          {comprehensionActive && currentComprehensionQuestion && (
            <ThemedView style={styles.dictionaryBox}>
              <ThemedText type="subtitle">
                📝 Compreensão textual
              </ThemedText>

              <ThemedText>
                {comprehensionStory?.title}
              </ThemedText>

              <ThemedText>
                Pergunta {comprehensionIndex + 1} de {comprehensionQuestions.length}
              </ThemedText>

              <ThemedText type="title">
                {currentComprehensionQuestion.question}
              </ThemedText>

              {comprehensionOptions.map((option) => (
                <Pressable
                  key={option}
                  onPress={() => answerComprehension(option)}
                  disabled={comprehensionAnswer !== null}
                  style={styles.saveButton}
                >
                  <ThemedText>
                    {comprehensionAnswer === option ? '🔘 ' : '⚪ '}
                    {option}
                  </ThemedText>
                </Pressable>
              ))}
              {comprehensionAnswer !== null && (
                <ThemedView>
                  <ThemedText type="subtitle">
                    {comprehensionAnswer === currentComprehensionQuestion.correctAnswer
                      ? '✅ Correto! Muito bem!'
                      : '❌ Resposta incorreta'}
                  </ThemedText>

                  <ThemedText>
                    Resposta correta: {currentComprehensionQuestion.correctAnswer}
                  </ThemedText>

                  <ThemedText type="subtitle">
                    💡 Explicação
                  </ThemedText>

                  <ThemedText>
                    {currentComprehensionQuestion.explanation}
                  </ThemedText>

                  <Pressable
                    onPress={nextComprehension}
                    style={styles.audioButton}
                  >
                    <ThemedText>
                      {comprehensionIndex + 1 < comprehensionQuestions.length
                        ? 'Próxima pergunta ➜'
                        : 'Ver resultado 🏆'}
                    </ThemedText>
                  </Pressable>
                </ThemedView>
              )}

              <Pressable
                onPress={() => {
                  setComprehensionActive(false);
                  setComprehensionFinished(false);
                  setComprehensionAnswer(null);
                }}
                style={styles.saveButton}
              >
                <ThemedText>
                  Sair do exercício
                </ThemedText>
              </Pressable>

            </ThemedView>
          )}

          {comprehensionFinished &&
            comprehensionStory &&
            comprehensionQuestions.length > 0 && (
              <ThemedView style={styles.dictionaryBox}>
                <ThemedText type="subtitle">
                  🏆 Compreensão textual concluída!
                </ThemedText>

                <ThemedText>
                  {comprehensionStory.title}
                </ThemedText>

                <ThemedText type="title">
                  {comprehensionScore} de {comprehensionQuestions.length} acertos
                </ThemedText>

                <ThemedText>
                  Você acertou{' '}
                  {Math.round(
                    (comprehensionScore / comprehensionQuestions.length) * 100
                  )}% das perguntas.
                </ThemedText>

                <Pressable
                  onPress={() => startComprehension(comprehensionStory)}
                  style={styles.saveButton}
                >
                  <ThemedText>
                    🔄 Tentar novamente
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setComprehensionFinished(false);
                    setComprehensionStory(null);
                  }}
                  style={styles.saveButton}
                >
                  <ThemedText>
                    📖 Voltar à leitura
                  </ThemedText>
                </Pressable>
              </ThemedView>
            )}

          {reviewActive && reviewWords.length > 0 && (
            <ThemedView style={styles.dictionaryBox}>
              <ThemedText type="subtitle">
                🧠 Revisão de inglês
              </ThemedText>

              <ThemedText>
                Palavra {reviewIndex + 1} de {reviewWords.length}
              </ThemedText>

              <ThemedText type="title">
                What does "{words[reviewWords[reviewIndex]].word}" mean?
              </ThemedText>

              {reviewOptions.map((option) => (
                <Pressable
                  key={option}
                  onPress={() => setReviewAnswer(option)}
                  style={styles.saveButton}
                >
                  <ThemedText>
                    {reviewAnswer === option ? '🔘 ' : '⚪ '}
                    {option}
                  </ThemedText>
                </Pressable>
              ))}

              <Pressable
                onPress={() => {
                  if (reviewAnswer === null) {
                    alert('Escolha uma resposta primeiro!');
                    return;
                  }

                  const correctAnswer =
                    words[reviewWords[reviewIndex]].meaning;

                  const isCorrect = reviewAnswer === correctAnswer;

                  if (isCorrect) {
                    setReviewScore((score) => score + 1);
                    alert('Correct! Muito bem! 🎉');
                  } else {
                    alert(`A resposta correta é: ${correctAnswer}`);
                  }

                  if (reviewIndex + 1 < reviewWords.length) {
                    const nextIndex = reviewIndex + 1;

                    setReviewIndex(nextIndex);
                    setReviewAnswer(null);
                    setReviewOptions(
                      generateReviewOptions(
                        words[reviewWords[nextIndex]].meaning
                      )
                    );
                  } else {
                    const finalScore =
                      reviewScore + (isCorrect ? 1 : 0);

                    setReviewActive(false);
                    setReviewAnswer(null);
                    setReviewScore(finalScore);
                    setReviewFinished(true);
                  }
                }}
                style={styles.audioButton}
              >
                <ThemedText>
                  Conferir resposta ➜
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={() => {
                  setReviewActive(false);
                  setReviewAnswer(null);
                }}
                style={styles.saveButton}
              >
                <ThemedText>
                  Sair da revisão
                </ThemedText>
              </Pressable>
            </ThemedView>
          )}

          {reviewFinished && reviewWords.length > 0 && (
            <ThemedView style={styles.dictionaryBox}>
              <ThemedText type="subtitle">
                🏆 Revisão concluída!
              </ThemedText>

              <ThemedText type="title">
                {reviewScore} de {reviewWords.length} acertos
              </ThemedText>

              <ThemedText>
                Você acertou{' '}
                {Math.round((reviewScore / reviewWords.length) * 100)}% das perguntas.
              </ThemedText>

              <Pressable
                onPress={startReview}
                style={styles.saveButton}
              >
                <ThemedText>
                  🔄 Tentar novamente
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={() => setReviewFinished(false)}
                style={styles.saveButton}
              >
                <ThemedText>
                  📚 Voltar às palavras salvas
                </ThemedText>
              </Pressable>
            </ThemedView>
          )}

          {expressionReviewActive &&
            !expressionReviewFinished &&
            reviewExpressions.length > 0 && (
              <ThemedView style={styles.dictionaryBox}>
                <ThemedText type="subtitle">
                  🧠 Revisão de expressões
                </ThemedText>

                <ThemedText>
                  Expressão {expressionReviewIndex + 1} de {reviewExpressions.length}
                </ThemedText>

                <ThemedText type="title">
                  What does "{reviewExpressions[expressionReviewIndex]}" mean?
                </ThemedText>

                {expressionReviewOptions.map((option) => (
                  <Pressable
                    key={option}
                    onPress={() => answerExpressionReview(option)}
                    disabled={expressionReviewAnswer !== null}
                    style={styles.saveButton}
                  >
                    <ThemedText>
                      {expressionReviewAnswer === option ? '🔘 ' : '⚪ '}
                      {option}
                    </ThemedText>
                  </Pressable>
                ))}
                {expressionReviewAnswer !== null && (
                  <ThemedView>
                    <ThemedText type="subtitle">
                      {expressionReviewAnswer ===
                        Object.values(expressionDictionary).find(
                          (item) =>
                            item.phrase === reviewExpressions[expressionReviewIndex]
                        )?.meaning
                        ? '✅ Correto! Muito bem!'
                        : '❌ Resposta incorreta'}
                    </ThemedText>

                    <ThemedText>
                      Resposta correta:{' '}
                      {Object.values(expressionDictionary).find(
                        (item) =>
                          item.phrase === reviewExpressions[expressionReviewIndex]
                      )?.meaning}
                    </ThemedText>
                    <Pressable
                      onPress={nextExpressionReview}
                      style={styles.audioButton}
                    >
                      <ThemedText>
                        {expressionReviewIndex + 1 < reviewExpressions.length
                          ? 'Próxima expressão ➜'
                          : 'Ver resultado 🏆'}
                      </ThemedText>
                    </Pressable>
                  </ThemedView>
                )}

                <Pressable
                  onPress={() => {
                    setExpressionReviewActive(false);
                    setExpressionReviewFinished(false);
                    setExpressionReviewAnswer(null);
                  }}
                  style={styles.saveButton}
                >
                  <ThemedText>
                    Sair da revisão
                  </ThemedText>
                </Pressable>

              </ThemedView>
            )}

          {expressionReviewFinished && reviewExpressions.length > 0 && (
            <ThemedView style={styles.dictionaryBox}>
              <ThemedText type="subtitle">
                🏆 Revisão de expressões concluída!
              </ThemedText>

              <ThemedText type="title">
                {expressionReviewScore} de {reviewExpressions.length} acertos
              </ThemedText>

              <ThemedText>
                Você acertou{' '}
                {Math.round(
                  (expressionReviewScore / reviewExpressions.length) * 100
                )}% das perguntas.
              </ThemedText>

              <Pressable
                onPress={startExpressionReview}
                style={styles.saveButton}
              >
                <ThemedText>
                  🔄 Tentar novamente
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={() => {
                  setExpressionReviewActive(false);
                  setExpressionReviewFinished(false);
                  setExpressionReviewAnswer(null);
                }}
                style={styles.saveButton}
              >
                <ThemedText>
                  💬 Voltar às expressões salvas
                </ThemedText>
              </Pressable>
            </ThemedView>
          )}

          <ThemedView style={styles.savedBox}>
            <ThemedText type="subtitle">
              📚 Minhas palavras
            </ThemedText>

            <TextInput
              style={styles.searchInput}
              placeholder="Buscar palavra salva..."
              value={searchSavedWords}
              onChangeText={setSearchSavedWords}
              autoCapitalize="none"
            />

            <Pressable
              onPress={startReview}
              style={styles.saveButton}
            >
              <ThemedText>
                🧠 Revisar minhas palavras
              </ThemedText>
            </Pressable>

            {savedWords.length === 0 ? (
              <ThemedText>
                Nenhuma palavra salva ainda.
              </ThemedText>
            ) : (
              <>
                <ThemedText>
                  {savedWords.length} palavra(s) salva(s).
                </ThemedText>

                {searchSavedWords.trim() !== '' && filteredSavedWords.length === 0 && (
                  <ThemedText>
                    Nenhuma palavra encontrada.
                  </ThemedText>
                )}

                {filteredSavedWords.map((word) => {
                  const savedWord = words[word];

                  return (
                    <ThemedView
                      key={word}
                      style={styles.savedWordButton}
                    >
                      <Pressable onPress={() => selectWord(word)}>
                        <ThemedText style={styles.savedWord}>
                          ⭐ {savedWord.word}
                        </ThemedText>

                        <ThemedText style={styles.savedWordMeaning}>
                          {savedWord.meaning}
                        </ThemedText>

                        <ThemedText style={styles.savedWordPronunciation}>
                          / {savedWord.pronunciation} /
                        </ThemedText>
                      </Pressable>

                      <Pressable
                        onPress={() =>
                          Speech.speak(savedWord.word, { language: 'en-US' })
                        }
                        style={styles.savedWordAudioButton}
                      >
                        <ThemedText>
                          🔊 Ouvir
                        </ThemedText>
                      </Pressable>

                      <Pressable
                        onPress={() => removeSavedWord(word)}
                        style={styles.savedWordAudioButton}
                      >
                        <ThemedText>
                          🗑️ Remover
                        </ThemedText>
                      </Pressable>
                    </ThemedView>
                  );
                })}
              </>
            )}
          </ThemedView>

          <ThemedView style={styles.savedBox}>
            <ThemedText type="subtitle">
              💬 Minhas expressões
            </ThemedText>

            <TextInput
              style={styles.searchInput}
              placeholder="Buscar expressão salva..."
              value={searchSavedExpressions}
              onChangeText={setSearchSavedExpressions}
              autoCapitalize="none"
            />

            <Pressable
              onPress={startExpressionReview}
              style={styles.saveButton}
            >
              <ThemedText>
                🧠 Revisar minhas expressões
              </ThemedText>
            </Pressable>

            <ThemedText>
              {savedExpressions.length} expressão(ões) salva(s).
            </ThemedText>

            {searchSavedExpressions.trim() !== '' &&
              filteredSavedExpressions.length === 0 && (
                <ThemedText>
                  Nenhuma expressão encontrada.
                </ThemedText>
              )}

            {filteredSavedExpressions.map((expression) => {
              const savedExpression = Object.values(expressionDictionary).find(
                (item) =>
                  item.phrase.toLowerCase().replace(/[?!.\s]+$/g, '') ===
                  expression.toLowerCase().replace(/[?!.\s]+$/g, '')
              );

              if (!savedExpression) return null;

              return (
                <ThemedView
                  key={expression}
                  style={styles.savedWordButton}
                >
                  <Pressable onPress={() => selectExpression(expression)}>
                    <ThemedText style={styles.savedWord}>
                      ⭐ {savedExpression.phrase}
                    </ThemedText>

                    <ThemedText style={styles.savedWordMeaning}>
                      {savedExpression.meaning}
                    </ThemedText>

                    <ThemedText style={styles.savedWordPronunciation}>
                      / {savedExpression.pronunciation} /
                    </ThemedText>
                  </Pressable>

                  <ThemedText>
                    Example: {savedExpression.example}
                  </ThemedText>

                  <Pressable
                    onPress={() =>
                      Speech.speak(savedExpression.phrase, {
                        language: 'en-US',
                      })
                    }
                    style={styles.savedWordAudioButton}
                  >
                    <ThemedText>
                      🔊 Ouvir
                    </ThemedText>
                  </Pressable>

                  <Pressable
                    onPress={() => toggleSavedExpressionFromList(expression)}
                    style={styles.savedWordAudioButton}
                  >
                    <ThemedText>
                      🗑️ Remover
                    </ThemedText>
                  </Pressable>
                </ThemedView>
              );
            })}
          </ThemedView>

          <ThemedView style={styles.tipBox}>
            <ThemedText type="subtitle">
              💡 Learning tip
            </ThemedText>

            <ThemedText>
              Tap a word you don't know. Soon, you'll be able to
              see its meaning, pronunciation and examples.
            </ThemedText>
          </ThemedView>
        </ScrollView>
      </SafeAreaView>
    </ThemedView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  searchInput: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
    marginBottom: 12,
    color: '#000',
    backgroundColor: '#fff',
  },

  safeArea: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 60,
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
  },

  title: {
    textAlign: 'center',
    marginBottom: 6,
  },

  subtitle: {
    textAlign: 'center',
    marginBottom: 24,
    opacity: 0.7,
  },

  levelBox: {
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 30,
  },

  storyTitle: {
    marginBottom: 24,
  },

  storySelector: {
    gap: 10,
    marginBottom: 24,
  },
  storyButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#888888',
  },

  storyButtonActive: {
    backgroundColor: '#DCEBFF',
    borderColor: '#3973C6',
  },

  storyButtonText: {
    fontSize: 16,
  },

  paragraph: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: 22,
  },

  storyText: {
    fontSize: 20,
    lineHeight: 34,
    marginRight: 5,
  },

  inlineWord: {
    marginHorizontal: 3,
    borderRadius: 5,
    backgroundColor: '#EAF2FF',
    borderWidth: 1,
    borderColor: '#C5D9F5',
    paddingHorizontal: 2,
  },

  word: {
    fontSize: 20,
    lineHeight: 34,
    color: '#2457A7',
  },

  dictionaryBox: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    gap: 10,
  },

  pronunciation: {
    fontSize: 18,
    opacity: 0.8,
  },

  meaning: {
    fontSize: 18,
  },

  exampleTitle: {
    marginTop: 8,
    fontWeight: 'bold',
  },

  audioButton: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },

  saveButton: {
    marginTop: 4,
    padding: 12,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },

  savedBox: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    gap: 10,
  },

  savedWordButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },

  savedWordAudioButton: {
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },

  savedWord: {
    fontSize: 18,
    textDecorationLine: 'underline',
  },

  savedWordMeaning: {
    fontSize: 16,
    marginTop: 3,
  },

  savedWordPronunciation: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 2,
  },

  tipBox: {
    marginTop: 20,
    padding: 20,
    borderRadius: 16,
    gap: 10,
  },
});