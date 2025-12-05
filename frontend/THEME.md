# RPMS Theme Documentation

This document describes the theme system extracted from the UI mockups and implemented in the frontend.

## Design Tokens

### Colors

- **Primary**: `#e74c3c` (Red) - Main brand color
- **Primary Hover**: `#c0392b` - Darker red for hover states
- **Secondary Gradient**: `#667eea` to `#764ba2` (Purple gradient)
- **Success**: `#27ae60` (Green)
- **Warning**: `#f39c12` (Orange)
- **Info**: `#3498db` (Blue)
- **Dark**: `#2c3e50` and `#34495e` - Dark backgrounds
- **Text**: `#333` (primary), `#666` (secondary), `#999` (tertiary)

### Agency Colors

- **GHA**: `#e74c3c` (Red)
- **DUR**: `#3498db` (Blue)
- **DFR**: `#27ae60` (Green)

### Typography

- **Font Family**: Inter (from Google Fonts)
- **Font Weights**: 300, 400, 500, 600, 700

### Spacing

Uses Tailwind's spacing scale with custom values matching the mockup design.

### Border Radius

- Small: `5px`
- Medium: `8px`
- Large: `10px`
- Extra Large: `15px`
- Full: `50px` (for buttons)

### Shadows

- Small: `0 2px 5px rgba(0, 0, 0, 0.1)`
- Medium: `0 2px 10px rgba(0, 0, 0, 0.1)`
- Large: `0 10px 30px rgba(0, 0, 0, 0.1)`
- Extra Large: `0 20px 40px rgba(0, 0, 0, 0.15)`
- Header: `0 2px 20px rgba(0, 0, 0, 0.1)`

## Components

### Layout Components

- **Header**: Fixed header with navigation (supports default and dashboard variants)
- **Footer**: Site footer with copyright and agency information
- **Navigation**: Horizontal navigation bar with active state

### UI Components

- **Button**: Primary, secondary, and danger variants with icon support
- **Input**: Form input with label and error states
- **FeatureCard**: Card component for feature showcase with hover effects
- **StatItem**: Statistic display component

### Section Components

- **HeroSection**: Landing page hero with CTA buttons
- **FeaturesSection**: Grid of feature cards
- **StatsSection**: Statistics display with gradient background

## Usage

All components follow the design system and use Tailwind CSS classes that map to the theme tokens. The theme is defined in `src/lib/theme.ts` and configured in `tailwind.config.ts`.

## Responsive Design

The theme includes responsive breakpoints:
- Mobile: < 480px
- Tablet: 480px - 768px
- Desktop: 768px - 1200px
- Large Desktop: > 1200px

All components are mobile-first and responsive.

