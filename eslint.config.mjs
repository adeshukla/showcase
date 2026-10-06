import coreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const config = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'out/**',
      '.lighthouseci/**',
      'playwright-report/**',
      'test-results/**',
      // Gitignored scratch: design demos and raw media, never shipped.
      'raw/**',
    ],
  },
  ...coreWebVitals,
  ...nextTypescript,
  {
    rules: {
      // docs/07-conventions.md §3 and §8.
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'framer-motion', message: 'Renamed. Import from "motion/react".' },
            { name: 'gsap/all', message: 'Import plugins individually, e.g. "gsap/ScrollTrigger".' },
            { name: 'locomotive-scroll', message: 'Superseded by Lenis (docs/DECISIONS.md).' },
          ],
        },
      ],
    },
  },
];

export default config;
