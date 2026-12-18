/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte}'],
  theme: {
    extend: {
      screens: {
        sm: '576px',
        md: '768px',
        lg: '992px',
        xl: '1200px',
        xxl: '1400px',
        '3xl': '1600px',
        '4xl': '1800px'
      },
      colors: {
        //blue color
        b10: '#CFD8FA',
        b50: '#e6f0ff',
        b75: '#96c0ff',
        b100: '#6ba6ff',
        b200: '#2b7fff',
        b300: '#0065ff',
        b400: '#0047B3',
        b500: '#003e9c',
        b900: '#1E2783',

        //yellow color (PSA logo: golden-yellow sunburst fading to orange)
        y50: '#fef9ea',
        y75: '#fde8a7',
        y100: '#fcdf83',
        y200: '#fad14d',
        y300: '#FDC500',
        y400: '#C97A0A',
        y500: '#987919',
        y600: '#FFAB00',

        //violate color
        v50: '#f0ebff',
        v75: '#c3adff',
        v100: '#aa8bff',
        v200: '#8659ff',
        v300: '#6d37ff',
        v400: '#4c27b3',
        v500: '#42229c',

        //neutral color
        n10: '#fafafb',
        n20: '#f5f5f7',
        n30: '#ececef',
        n40: '#e0e0e5',
        n50: '#c3c3ce',
        n60: '#b4b4c2',
        n70: '#a8a8b8',
        n80: '#9a99ac',
        n90: '#8b8ba0',
        n100: '#7d7c94',
        n200: '#6e6e88',
        n300: '#605f7c',
        n400: '#545372',
        n500: '#454567',
        n600: '#39395d',
        n700: '#29284f',
        n800: '#1a1943',
        n900: '#0A2412',

        //green-color (PSA logo: hand/leaves vivid grass green)
        g50: '#EAF8EC',
        g75: '#A8E6B4',
        g100: '#B9FF5A',
        g200: '#ABFF38',
        g300: '#2FA84F',
        g400: '#1B8A3D',

        //red color
        r50: '#F9E7E4',
        r100: '#FFAC82',
        r300: '#FF5630',

        // orange color
        o300: '#FFAB00',

        //electric blue,
        eb50: '#C9DBF5',
        eb100: '#ADF8FF',
        eb200: '#5AF0FF',

        // bg color
        bg1: '#F3FFD7',
        bg2: '#C6EFF3',
        bg3: '#FFF5CC',
        bg4: '#EFF7E4',
        bg5: '#FFCCC3',
        bg6: '#FEF6E5',

        // stroke color
        sp: 'rgba(154, 153, 172, .4)',

        // PSA design system (after taramoney.com: warm off-white page, white cards,
        // one strong accent, saturated solid cards)
        forest: '#0F2E1F',
        forest2: '#173D2A',
        moss: '#1B8A3D',
        olive: '#465626',
        sage: '#EAF5EC', // accent-muted (green tint)
        cream: '#FFFFFF', // card
        paper: '#FAF9F7', // page
        line: '#EAEAEA', // hairline border
        mute: '#6B6B6B',
        sun: '#FDC500',
        sunsoft: '#FFF3C4',
        clay: '#C4552D',
        claysoft: '#FBE7DE',
        ink: '#1A1A1A',
        // solid card colours
        cgreen: '#1B5E20',
        cbrown: '#4C1400',
        cblue: '#0D47A1',
        cnavy: '#120751',
        ccoal: '#323232'
      },
      fontFamily: {
        display: ['Figtree', 'system-ui', 'sans-serif'],
        body: ['Figtree', 'system-ui', 'sans-serif'],
        serif: ['ui-serif', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        label: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      padding: {
        25: '100px',
        30: '120px',
        15: '60px'
      }
    }
  },
  plugins: []
};
