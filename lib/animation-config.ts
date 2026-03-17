/**
 * Animation configuration profiles for different device sizes and capabilities
 * Used throughout the application for consistent animation behavior
 */

export const ANIMATION_PROFILES = {
  // Desktop (lg+ breakpoint)
  desktop: {
    particles: {
      count: 20,
      opacity: 0.4,
      speed: 1,
    },
    mouseTracking: {
      enabled: true,
      sensitivity: 1,
    },
    transforms3D: {
      enabled: true,
      perspective: 1000,
      rotationScale: 1,
    },
    overlays: {
      opacity: 0.08,
      blurEnabled: true,
    },
    transitions: {
      duration: 0.4,
      easing: 'ease-in-out',
    },
  },

  // Laptop (lg breakpoint)
  laptop: {
    particles: {
      count: 12,
      opacity: 0.35,
      speed: 0.9,
    },
    mouseTracking: {
      enabled: true,
      sensitivity: 0.8,
    },
    transforms3D: {
      enabled: true,
      perspective: 800,
      rotationScale: 0.8,
    },
    overlays: {
      opacity: 0.06,
      blurEnabled: true,
    },
    transitions: {
      duration: 0.35,
      easing: 'ease-in-out',
    },
  },

  // Tablet (md breakpoint)
  tablet: {
    particles: {
      count: 6,
      opacity: 0.2,
      speed: 0.7,
    },
    mouseTracking: {
      enabled: false,
      sensitivity: 0,
    },
    transforms3D: {
      enabled: false,
      perspective: 0,
      rotationScale: 0,
    },
    overlays: {
      opacity: 0.03,
      blurEnabled: false,
    },
    transitions: {
      duration: 0.3,
      easing: 'ease-in-out',
    },
  },

  // Mobile (sm breakpoint)
  mobile: {
    particles: {
      count: 0,
      opacity: 0,
      speed: 0,
    },
    mouseTracking: {
      enabled: false,
      sensitivity: 0,
    },
    transforms3D: {
      enabled: false,
      perspective: 0,
      rotationScale: 0,
    },
    overlays: {
      opacity: 0.01,
      blurEnabled: false,
    },
    transitions: {
      duration: 0.25,
      easing: 'ease-in-out',
    },
  },

  // Reduced motion profile (accessible)
  reduced: {
    particles: {
      count: 0,
      opacity: 0,
      speed: 0,
    },
    mouseTracking: {
      enabled: false,
      sensitivity: 0,
    },
    transforms3D: {
      enabled: false,
      perspective: 0,
      rotationScale: 0,
    },
    overlays: {
      opacity: 0,
      blurEnabled: false,
    },
    transitions: {
      duration: 0.05,
      easing: 'linear',
    },
  },
}

/**
 * Framer Motion animation variants that respect device capabilities
 */
export const ANIMATION_VARIANTS = {
  // Entrance animations (always enabled unless reduced-motion)
  entrance: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 },
  },

  // Hover animations (disabled on mobile)
  hover: {
    whileHover: { scale: 1.05 },
    transition: { duration: 0.2 },
  },

  // 3D rotation (desktop only)
  rotate3D: {
    whileHover: { rotateX: 10, rotateY: 10 },
    transition: { duration: 0.3 },
  },

  // Simple 2D scale (tablet/mobile)
  scale2D: {
    whileHover: { scale: 1.02 },
    transition: { duration: 0.2 },
  },

  // Particle animation
  particle: (duration: number) => ({
    animate: {
      y: -100,
      opacity: [0, 0.5, 0],
    },
    transition: {
      duration,
      repeat: Infinity,
    },
  }),
}

/**
 * Get animation profile based on breakpoint
 */
export function getAnimationProfile(breakpoint: 'sm' | 'md' | 'lg' | 'xl' | '2xl') {
  switch (breakpoint) {
    case 'sm':
      return ANIMATION_PROFILES.mobile
    case 'md':
      return ANIMATION_PROFILES.tablet
    case 'lg':
      return ANIMATION_PROFILES.laptop
    case 'xl':
    case '2xl':
      return ANIMATION_PROFILES.desktop
    default:
      return ANIMATION_PROFILES.desktop
  }
}

/**
 * CSS class names for responsive animations
 */
export const ANIMATION_CLASSES = {
  resizeSmooth: 'transition-all duration-300 ease-in-out',
  resizeSmoothFast: 'transition-all duration-200 ease-in-out',
  resizeSmoothSlow: 'transition-all duration-500 ease-in-out',
  staggerContainer: 'transition-all duration-400 ease-in-out',
}
