import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#e74c3c',
          hover: '#c0392b',
          light: 'rgba(231, 76, 60, 0.1)',
        },
        secondary: {
          start: '#667eea',
          end: '#764ba2',
        },
        success: '#27ae60',
        warning: '#f39c12',
        info: '#3498db',
        dark: {
          DEFAULT: '#2c3e50',
          light: '#34495e',
        },
        text: {
          DEFAULT: '#333',
          secondary: '#666',
          tertiary: '#999',
        },
        agency: {
          gha: '#e74c3c',
          dur: '#3498db',
          dfr: '#27ae60',
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'gradient-dark': 'linear-gradient(135deg, #2c3e50, #34495e)',
      },
      boxShadow: {
        sm: '0 2px 5px rgba(0, 0, 0, 0.1)',
        md: '0 2px 10px rgba(0, 0, 0, 0.1)',
        lg: '0 10px 30px rgba(0, 0, 0, 0.1)',
        xl: '0 20px 40px rgba(0, 0, 0, 0.15)',
        header: '0 2px 20px rgba(0, 0, 0, 0.1)',
      },
    },
  },
  plugins: [],
}

export default config

