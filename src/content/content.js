// ─────────────────────────────────────────────────────────────
//  EVERYTHING YOU NEED TO PERSONALISE IS IN THIS ONE FILE.
//  To swap a photo or video, overwrite the file in
//  src/assets/media/ using the same name (or change the import).
// ─────────────────────────────────────────────────────────────
import memoryPhoto1 from '../assets/media/memory-photo-1.jpg'
import memoryPhoto2 from '../assets/media/memory-photo-2.jpg'
import memoryPhoto3 from '../assets/media/memory-photo-3.jpg'
import memoryPhoto4 from '../assets/media/memory-photo-4.jpg'
import memoryPhoto5 from '../assets/media/memory-photo-5.jpg'
import memoryPhoto6 from '../assets/media/memory-photo-6.jpg'
import memoryVideo1 from '../assets/media/memory-video-1.mp4'
import memoryVideo2 from '../assets/media/memory-video-2.mp4'
import memoryVideo3 from '../assets/media/memory-video-3.mp4'
import memoryVideo4 from '../assets/media/memory-video-4.mp4'
import memoryVideo5 from '../assets/media/memory-video-5.mp4'
import memoryVideo6 from '../assets/media/memory-video-6.mp4'
import memoryVideo7 from '../assets/media/memory-video-7.mp4'
import memoryVideoPoster1 from '../assets/media/memory-video-1-poster.jpg'
import memoryVideoPoster2 from '../assets/media/memory-video-2-poster.jpg'
import memoryVideoPoster3 from '../assets/media/memory-video-3-poster.jpg'
import memoryVideoPoster4 from '../assets/media/memory-video-4-poster.jpg'
import memoryVideoPoster5 from '../assets/media/memory-video-5-poster.jpg'
import memoryVideoPoster6 from '../assets/media/memory-video-6-poster.jpg'
import memoryVideoPoster7 from '../assets/media/memory-video-7-poster.jpg'

import music from '../assets/media/music.mp3'

export const names = {
  her: 'my love', // her name or nickname
  you: '', // your name, used as the signature
}

export const intro = {
  above: 'To someone very special ❤️',
  below: 'You have a little letter waiting for you...',
  hint: 'Tap the heart seal',
}

export const letter = {
  date: '1st January 2027',
  greeting: `Happy New Year,`,
  paragraphs: [
    'Before the world fills your phone with wishes, I wanted to send you something straight from my heart.',
    'Through everything that happened between us, my feelings for you never truly faded. I miss you, our conversations, your laughter, and the little moments I once took for granted.',
    'I know I’ve made mistakes, and I’m genuinely sorry for the ways I hurt you. I wish I could go back and handle things differently. If you ever give me another chance, I want to earn your trust through patience, consistency, and the way I treat you every day.',
    'My deepest wish for 2027 is that we find our way back to each other. I understand that your heart needs to feel ready, and I’ll respect whatever you choose.',
    'I pray this year brings you peace, happiness, and everything you’ve been hoping for.',
    'Happy New Year, beautiful. I still love you, and I’d be grateful for the chance to show you how much. ❤️',
  ],
  closing: '',
}

export const memories = {
  title: 'Our memories',
  intro: 'Swipe the photo, or use the arrows.',
  photos: [
    { src: memoryPhoto1, alt: 'A mirror photo in a pink top and black skirt', caption: 'One of my favorite looks', date: 'Add the date' },
    { src: memoryPhoto2, alt: 'A close moment together, holding hands', caption: 'The little moments I keep', date: 'Add the date' },
    { src: memoryPhoto3, alt: 'A mirror selfie in a pink top', caption: 'You, looking like you', date: 'Add the date' },
    { src: memoryPhoto4, alt: 'A couple sharing a hug at home', caption: 'A moment I want to keep', date: 'Add the date' },
    { src: memoryPhoto5, alt: 'A photo from the night we met', caption: 'The night our story began', date: 'September 22, 2025' },
    { src: memoryPhoto6, alt: 'A photo from your first date', caption: 'Our first date', date: 'October 17, 2026' },
  ],
  videos: [
    { src: memoryVideo1, poster: memoryVideoPoster1, caption: 'A little close to you', date: 'Add the date' },
    { src: memoryVideo2, poster: memoryVideoPoster2, caption: 'Right here with you', date: 'Add the date' },
    { src: memoryVideo3, poster: memoryVideoPoster3, caption: 'Us out in the sunshine', date: 'Add the date' },
    { src: memoryVideo4, poster: memoryVideoPoster4, caption: 'One more little memory', date: 'Add the date' },
    { src: memoryVideo5, poster: memoryVideoPoster5, caption: 'A night together', date: 'Add the date' },
    { src: memoryVideo6, poster: memoryVideoPoster6, caption: 'Just being silly', date: 'Add the date' },
    { src: memoryVideo7, poster: memoryVideoPoster7, caption: 'The moment it all became clear', date: 'Add the date' },
  ],
  timelineTitle: 'How we got here',
  // `photo` is the position in the list above (0 = first). Remove it for no picture link.
  timeline: [
    { date: 'September 22, 2025', title: 'WE MET', text: "It all started one beautiful night when your friend introduced us to each other. I honestly had no idea that such a simple introduction would become the beginning of something so special. I didn't know what the future had planned for us, but I'm grateful that our paths crossed that night. What started as a random introduction slowly became a connection I never expected, and eventually, someone I couldn't imagine my days without.", photo: 4 },
    { date: 'October 17, 2026', title: 'Our first proper date', text: 'I still remember the little moments we shared that day. Being around you, talking and laughing made everything feel so special. It wasn\'t about where we went or what we did; it was simply about spending time with you. I honestly wished the moment could last a little longer.', photo: 5 },
    { date: 'September', title: 'When I knew', text: 'I think I knew you were becoming someone special to me when I started realising how much your presence meant in my life. It wasn’t just about the conversations or the beautiful moments we shared; it was the way you made me smile without even trying. Somewhere along the way, you became more than just a girl I liked. You became someone I genuinely wanted in my future, someone worth loving, choosing and holding on to. ❤️', photo: 2, video: 6 },
    { date: '1 January 2027', title: 'A new year, still us', text: 'And the next page is blank on purpose.', photo: 3 },
  ],
}

// Make these true for her. One real, specific detail beats ten sweet lines.
export const reasons = {
  title: 'Things I love about you',
  intro: 'Open them one at a time.',
  notes: [
    { label: 'Your laugh', text: 'It changes the whole mood of a room, and mine first.' },
    { label: 'Your heart', text: 'You care about people even when nobody is watching.' },
    { label: 'Your strength', text: 'You carry hard things and still find a way to be soft.' },
    { label: 'Your mind', text: 'I love hearing how you see things, even when we disagree.' },
    { label: 'Your patience', text: 'You give me room to grow. I do not take it lightly.' },
    { label: 'Just you', text: 'No special reason needed. I would pick you again.' },
  ],
}

export const finale = {
  year: '2027',
  headline: 'Happy New Year, my love',
  message: 'Whatever this year brings, I want to meet it holding your hand.',
  button: 'Send you my love',
  after: 'Sent. There is plenty more where that came from.',
  replay: 'Read my letter again',
}

// The film that plays after the letter. Scenes run in order; edit, add or remove freely.
//   words: a line on a dark screen   photo: position in memories.photos (0 = first)
//   video: position in memories.videos
export const film = {
  button: 'Play our film',
  music, // swap in your song: overwrite src/assets/media/music.mp3
  scenes: [
    { words: 'Before you go on...', seconds: 3.5 },
    { words: 'come and remember with me.', seconds: 3.5 },
    { photo: 0, line: 'It started quietly.', seconds: 6 },
    { photo: 1, line: 'Then you became my favourite noise.', seconds: 6 },
    { photo: 2, line: 'I still look twice.', seconds: 6 },
    { video: 0, line: 'If I could keep moments moving.', seconds: 7 },
    { photo: 3, line: 'And I would live this again.', seconds: 6 },
    { words: 'Happy New Year, my love.', seconds: 5 },
  ],
  end: 'Keep going, there is more',
}
