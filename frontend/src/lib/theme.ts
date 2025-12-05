/**
 * RPMS Theme Configuration
 * Extracted from UI mockups to maintain design consistency
 */

export const theme = {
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
    background: {
      DEFAULT: '#f8f9fa',
      white: '#ffffff',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      darkGradient: 'linear-gradient(135deg, #2c3e50, #34495e)',
    },
    border: {
      DEFAULT: '#eee',
      light: '#f0f0f0',
    },
    agency: {
      gha: '#e74c3c',
      dur: '#3498db',
      dfr: '#27ae60',
    },
  },
  typography: {
    fontFamily: {
      sans: ['Inter', 'sans-serif'],
    },
    fontSize: {
      xs: '0.8rem',
      sm: '0.9rem',
      base: '1rem',
      lg: '1.1rem',
      xl: '1.2rem',
      '2xl': '1.3rem',
      '3xl': '1.5rem',
      '4xl': '2.5rem',
      '5xl': '3.5rem',
    },
    fontWeight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    '3xl': '4rem',
  },
  borderRadius: {
    sm: '5px',
    md: '8px',
    lg: '10px',
    xl: '15px',
    full: '50px',
  },
  shadows: {
    sm: '0 2px 5px rgba(0, 0, 0, 0.1)',
    md: '0 2px 10px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 30px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 40px rgba(0, 0, 0, 0.15)',
    header: '0 2px 20px rgba(0, 0, 0, 0.1)',
  },
  transitions: {
    default: 'all 0.3s',
    fast: 'all 0.15s',
    slow: 'all 0.6s',
  },
  breakpoints: {
    sm: '480px',
    md: '768px',
    lg: '1200px',
    xl: '1400px',
  },
} as const

export type Theme = typeof theme

