// ─────────────────────────────────────────────────────────────
//  EVERYTHING YOU NEED TO PERSONALISE IS IN THIS ONE FILE.
//  To swap a photo or video, overwrite the file in
//  src/assets/media/ using the same name (or change the import).
// ─────────────────────────────────────────────────────────────
import photo1 from '../assets/media/photo-1.webp'
import photo2 from '../assets/media/photo-2.webp'
import photo3 from '../assets/media/photo-3.webp'
import photo4 from '../assets/media/photo-4.webp'
import video1 from '../assets/media/video-1.mp4'
import videoPoster from '../assets/media/video-poster.webp'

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
    { src: photo1, alt: 'Memory one', caption: 'The beginning of us', date: 'Add the date' },
    { src: photo2, alt: 'Memory two', caption: 'That day we could not stop laughing', date: 'Add the date' },
    { src: photo3, alt: 'Memory three', caption: 'You, looking like that', date: 'Add the date' },
    { src: photo4, alt: 'Memory four', caption: 'One I replay often', date: 'Add the date' },
  ],
  videos: [{ src: video1, poster: videoPoster, caption: 'A moment that moves', date: 'Add the date' }],
  timelineTitle: 'How we got here',
  // `photo` is the position in the list above (0 = first). Remove it for no picture link.
  timeline: [
    { date: 'Add the date', title: 'We met', text: 'Write where you were and what you first noticed.', photo: 0 },
    { date: 'Add the date', title: 'Our first proper date', text: 'Write the small detail you still remember.', photo: 1 },
    { date: 'Add the date', title: 'When I knew', text: 'Write the moment it became serious for you.', photo: 2 },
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
