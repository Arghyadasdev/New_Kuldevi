export const slugify = (name) => (name || '').toLowerCase().trim().replace(/\s+/g, '-')

export const DEFAULT_CATEGORIES = [
  'Pens', 'Notebooks', 'Art Supplies', 'Office Supplies', 'Paper Products', 'Desk Accessories',
]

const INFO = {
  'pens': { bg: '#2456d6', tint: '#d3e0ff', dark: true, kn: 'ಪೆನ್‌ಗಳು', desc: 'Gel, ball and fountain pens' },
  'notebooks': { bg: '#d3263a', tint: '#ffd9dd', dark: true, kn: 'ನೋಟ್‌ಬುಕ್‌ಗಳು', desc: 'Ruled, plain and spiral-bound' },
  'art-supplies': { bg: '#ffbe1f', tint: '#ffeab0', dark: false, kn: 'ಕಲಾ ಸಾಮಗ್ರಿ', desc: 'Colours, brushes and sketch pads' },
  'office-supplies': { bg: '#0f8a7e', tint: '#c5ebe6', dark: true, kn: 'ಆಫೀಸ್ ಸಾಮಗ್ರಿ', desc: 'Staplers, clips and sticky notes' },
  'paper-products': { bg: '#93c9f5', tint: '#d3eaff', dark: false, kn: 'ಕಾಗದ ಉತ್ಪನ್ನಗಳು', desc: 'Paper and cards' },
  'desk-accessories': { bg: '#ff93b4', tint: '#ffdbe7', dark: false, kn: 'ಡೆಸ್ಕ್ ಸಾಮಗ್ರಿ', desc: 'Pen stands and organisers' },
}

export function categoryInfo(name) {
  return INFO[slugify(name)] || { bg: '#8d7a7f', tint: '#f3eff0', dark: false, kn: '', desc: '' }
}
